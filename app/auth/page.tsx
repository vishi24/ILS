import { redirect } from "next/navigation";

import { AuthCard } from "@/components/auth/auth-card";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AuthPage({
  searchParams
}: {
  searchParams: {
    error?: string;
    message?: string;
  };
}) {
  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("users")
      .select("is_active")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.is_active !== false) {
      redirect("/");
    }
  }

  return (
    <main className="page-grid min-h-screen py-12">
      <div className="container flex min-h-[calc(100vh-6rem)] items-center">
        <AuthCard error={searchParams.error} message={searchParams.message} />
      </div>
    </main>
  );
}
