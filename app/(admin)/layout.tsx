import { ReactNode } from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export const instant = false;

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      {children}
    </section>
  );
}
