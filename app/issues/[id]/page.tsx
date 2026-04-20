import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { IssueDetail } from "@/components/issues/issue-detail";
import { RemarkForm } from "@/components/issues/remark-form";
import { RemarksList } from "@/components/issues/remarks-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentProfile, getIssueById, getRemarksForIssue } from "@/lib/supabase/queries";

export default async function IssueDetailPage({
  params,
  searchParams
}: {
  params: { id: string };
  searchParams: { error?: string };
}) {
  const [profile, issue, remarks] = await Promise.all([
    getCurrentProfile(),
    getIssueById(params.id),
    getRemarksForIssue(params.id)
  ]);

  return (
    <AppShell profile={profile}>
      <div className="mb-6">
        <Button asChild variant="ghost">
          <Link href="/">
            <ChevronLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
        </Button>
      </div>

      <div className="grid gap-6">
        {searchParams.error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {searchParams.error}
          </div>
        ) : null}
        <IssueDetail issue={issue} />
        <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
          <Card>
            <CardHeader>
              <CardTitle>Add Remark</CardTitle>
              <CardDescription>
                Store implementation notes, QA observations, or deployment updates with a
                timestamp.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RemarkForm issueId={issue.id} />
            </CardContent>
          </Card>
          <RemarksList remarks={remarks} />
        </div>
      </div>
    </AppShell>
  );
}
