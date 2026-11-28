import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { FotosAdminClient } from "./FotosAdminClient";

export const metadata = {
  title: "Fotos",
};

export default async function AdminFotosPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }

  return <FotosAdminClient />;
}
