import { AppShell } from "@/components/app-shell";
import { IssueForm } from "@/components/issues/issue-form";
import { getCurrentProfile, getIssueDropdownOptionMap } from "@/lib/supabase/queries";

export default async function NewIssuePage({
  searchParams
}: {
  searchParams: { error?: string };
}) {
  const [profile, dropdowns] = await Promise.all([
    getCurrentProfile(),
    getIssueDropdownOptionMap()
  ]);

  return (
    <AppShell profile={profile}>
      <div className="mx-auto max-w-4xl">
        <IssueForm
          error={searchParams.error}
          severityOptions={dropdowns.severityOptions}
          statusOptions={dropdowns.statusOptions}
          moduleOptions={dropdowns.moduleOptions}
        />
      </div>
    </AppShell>
  );
}
