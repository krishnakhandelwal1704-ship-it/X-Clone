import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

async function RootGate(): Promise<never> {
  await connection();
  const session = await auth();
  redirect(session?.user?.id ? "/home" : "/login");
}

export default function RootPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Loading...</div>}>
      <RootGate />
    </Suspense>
  );
}
