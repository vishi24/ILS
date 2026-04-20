import { AppShell } from "@/components/app-shell";
import { AdminOverview } from "@/components/admin/admin-overview";
import { CreateUserForm } from "@/components/admin/create-user-form";
import { MasterDataPanel } from "@/components/admin/master-data-panel";
import { UserManagementTable } from "@/components/admin/user-management-table";
import {
  getAdminDropdownOptions,
  getAdminSummary,
  getAdminUsers,
  requireAdmin
} from "@/lib/supabase/queries";

export default async function AdminPage({
  searchParams
}: {
  searchParams: {
    error?: string;
    message?: string;
  };
}) {
  const profile = await requireAdmin();
  const [summary, users, dropdownOptions] = await Promise.all([
    getAdminSummary(),
    getAdminUsers(),
    getAdminDropdownOptions()
  ]);

  return (
    <AppShell profile={profile}>
      <section className="mb-10 max-w-3xl">
        <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary">
          Administrator Console
        </p>
        <h1 className="mt-3 text-4xl font-semibold">
          Manage users, roles, account status, and password resets.
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-600">
          This panel is restricted to administrators and uses a server-only Supabase
          secret key for privileged account operations and dropdown master-data management.
        </p>
      </section>

      <section className="space-y-6">
        {searchParams.error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {searchParams.error}
          </div>
        ) : null}
        {searchParams.message ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {searchParams.message}
          </div>
        ) : null}
        <AdminOverview summary={summary} />
        <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
          <CreateUserForm />
          <UserManagementTable users={users} currentUserId={profile.id} />
        </div>
        <MasterDataPanel options={dropdownOptions} />
      </section>
    </AppShell>
  );
}
