import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  ListObjectsV2Command,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const accountId = process.env.R2_ACCOUNT_ID;

if (accountId && accountId.startsWith("cfat_")) {
  throw new Error(
    "[R2] R2_ACCOUNT_ID parece ser um API Token (começa com 'cfat_'). " +
      "Informe o Account ID de 32 caracteres da Cloudflare em vez do token."
  );
}

const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
  },
});

const BUCKET = process.env.R2_BUCKET_NAME || "twobanks";
const PUBLIC_BASE = `https://visao.twobanks.wtf`;

export interface R2PhotoMetadata {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  width: number;
  height: number;
  capturedAt: string;
  camera: {
    model: string;
    lens?: string;
    focalLength?: string;
    aperture?: string;
    shutterSpeed?: string;
    iso?: number;
  };
  location: {
    name: string;
    region: string;
    latitude: number;
    longitude: number;
    elevationMeters?: number;
  };
  key: string;
  contentType: string;
  size: number;
  uploadedAt: string;
}

/**
 * Retorna a URL pública de um objeto no R2.
 */
export function r2PublicUrl(key: string): string {
  return `${PUBLIC_BASE}/${key}`;
}

/**
 * Faz upload de um arquivo para o R2.
 */
export async function r2Upload({
  key,
  body,
  contentType,
}: {
  key: string;
  body: Buffer | Uint8Array | Blob | string;
  contentType: string;
}) {
  await r2Client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
  return r2PublicUrl(key);
}

/**
 * Lista objetos de fotos no bucket (prefixo "fotos/").
 */
export async function r2ListPhotos(): Promise<R2PhotoMetadata[]> {
  const resp = await r2Client.send(
    new ListObjectsV2Command({
      Bucket: BUCKET,
      Prefix: "fotos/",
    })
  );

  const photos: R2PhotoMetadata[] = [];
  for (const obj of resp.Contents ?? []) {
    if (!obj.Key || obj.Key.endsWith("/")) continue;
    // Pula arquivos de metadados
    if (obj.Key.endsWith(".meta.json")) continue;

    const key = obj.Key;
    // Tenta ler metadados associados (<key>.meta.json)
    let meta: Partial<R2PhotoMetadata> | null = null;
    try {
      const metaResp = await r2Client.send(
        new GetObjectCommand({
          Bucket: BUCKET,
          Key: `${key}.meta.json`,
        })
      );
      const chunks: Uint8Array[] = [];
      for await (const chunk of metaResp.Body as AsyncIterable<Uint8Array>) {
        chunks.push(chunk);
      }
      const metaText = Buffer.concat(chunks).toString("utf-8");
      meta = JSON.parse(metaText);
    } catch {
      // Sem metadados; usa valores padrão a partir da chave
    }

    photos.push({
      id: meta?.id ?? key.replace("fotos/", "").replace(/\.[^/.]+$/, ""),
      title: meta?.title ?? key.split("/").pop() ?? key,
      description: meta?.description,
      imageUrl: meta?.imageUrl ?? r2PublicUrl(key),
      width: meta?.width ?? 0,
      height: meta?.height ?? 0,
      capturedAt: meta?.capturedAt ?? new Date().toISOString().split("T")[0],
      camera: meta?.camera ?? { model: "Desconhecida" },
      location: meta?.location ?? {
        name: "",
        region: "",
        latitude: 0,
        longitude: 0,
      },
      key,
      contentType: "image/jpeg",
      size: obj.Size ?? 0,
      uploadedAt: meta?.uploadedAt ?? obj.LastModified?.toISOString() ?? new Date().toISOString(),
    });
  }

  return photos.sort(
    (a, b) => b.capturedAt.localeCompare(a.capturedAt)
  );
}

/**
 * Salva um arquivo de metadados associado a uma foto.
 */
export async function r2SaveMetadata({
  key,
  metadata,
}: {
  key: string;
  metadata: R2PhotoMetadata;
}) {
  await r2Client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: `${key}.meta.json`,
      Body: JSON.stringify(metadata, null, 2),
      ContentType: "application/json",
    })
  );
}

/**
 * Gera uma URL assinada (presigned) para upload direto do cliente para o R2.
 */
export async function r2PresignedUploadUrl({
  key,
  contentType,
}: {
  key: string;
  contentType: string;
}): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(r2Client, command, { expiresIn: 300 }); // 5 minutos
}

/**
 * Remove um objeto do R2 (foto + metadados).
 */
export async function r2Delete(key: string) {
  await r2Client.send(
    new DeleteObjectCommand({ Bucket: BUCKET, Key: key })
  );
  try {
    await r2Client.send(
      new DeleteObjectCommand({ Bucket: BUCKET, Key: `${key}.meta.json` })
    );
  } catch {
    // ignora se metadados não existirem
  }
}

export { r2Client, BUCKET };
