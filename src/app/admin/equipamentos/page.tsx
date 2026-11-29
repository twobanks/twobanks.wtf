import { auth } from "@/auth";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { fetchGear } from "@/actions/gear";
import EquipamentosAdminClient from "@/components/admin/EquipamentosAdminClient";

export const metadata: Metadata = {
  title: "Equipamentos",
};

export default async function EquipamentosPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const allGear = await fetchGear({ userId });

  return (
    <main className="min-h-screen bg-background text-foreground p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <EquipamentosAdminClient allGear={allGear} />
      </div>
    </main>
  );
}