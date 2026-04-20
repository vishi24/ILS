import Link from "next/link";
import { ClipboardList, LayoutDashboard, PlusCircle, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { signOutAction } from "@/app/actions/auth";
import type { UserProfile } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { roleStyles } from "@/lib/constants";

export function AppShell({
  children,
  profile
}: {
  children: React.ReactNode;
  profile: UserProfile;
}) {
  return (
    <div className="page-grid min-h-screen">
      <header className="border-b border-white/60 bg-white/75 backdrop-blur">
        <div className="container flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary/10 p-2 text-primary">
              <ClipboardList className="h-6 w-6" />
            </div>
            <div>
              <Link href="/" className="text-lg font-semibold text-slate-950">
                DevFlow
              </Link>
              <p className="text-sm text-slate-500">
                Task and issue tracking for lean engineering teams
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:items-end">
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="ghost">
                <Link href="/">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
              </Button>
              {profile.role === "admin" ? (
                <Button asChild variant="ghost">
                  <Link href="/admin">
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </Link>
                </Button>
              ) : null}
              <Button asChild variant="secondary">
                <Link href="/issues/new">
                  <PlusCircle className="h-4 w-4" />
                  New Issue
                </Link>
              </Button>
            </div>

            <form action={signOutAction} className="flex flex-wrap items-center gap-3">
              <Badge className={roleStyles[profile.role]}>{profile.role}</Badge>
              <span className="text-sm text-slate-500">{profile.email}</span>
              <Button variant="outline" type="submit">
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="container py-10">{children}</main>
    </div>
  );
}
