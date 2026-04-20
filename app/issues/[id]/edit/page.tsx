import { AppShell } from "@/components/app-shell";
import { IssueForm } from "@/components/issues/issue-form";
import {
  getCurrentProfile,
  getIssueById,
  getIssueDropdownOptionMap
} from "@/lib/supabase/queries";

export default async function EditIssuePage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { error?: string };
}) {
  const [profile, issue, dropdowns] = await Promise.all([
    getCurrentProfile(),
    getIssueById(params.id),
    getIssueDropdownOptionMap()
  ]);

  return (
    <AppShell profile={profile}>
      <div className="mx-auto max-w-4xl">
        <IssueForm
          issue={issue}
          error={searchParams.error}
          severityOptions={dropdowns.severityOptions}
          statusOptions={dropdowns.statusOptions}
          moduleOptions={dropdowns.moduleOptions}
        />
      </div>
    </AppShell>
  );
}
