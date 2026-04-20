import { PlusCircle } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { IssueFilters } from "@/components/issues/issue-filters";
import { IssueList } from "@/components/issues/issue-list";
import { IssueOverview } from "@/components/issues/issue-overview";
import { getCurrentProfile, getIssueDropdownOptionMap, getIssues } from "@/lib/supabase/queries";
import type { IssueFilters as IssueFilterValues } from "@/lib/types";

function toIssueFilters(searchParams: {
  query?: string;
  severity?: string;
  status?: string;
  module?: string;
}): IssueFilterValues {
  return {
    query: searchParams.query,
    severity: searchParams.severity,
    status: searchParams.status,
    module: searchParams.module
  };
}

export default async function DashboardPage({
  searchParams
}: {
  searchParams: {
    query?: string;
    severity?: string;
    status?: string;
    module?: string;
  };
}) {
  const filters = toIssueFilters(searchParams);
  const [profile, issues] = await Promise.all([getCurrentProfile(), getIssues(filters)]);
  const { severityOptions, statusOptions, moduleOptions } = await getIssueDropdownOptionMap();

  return (
    <AppShell profile={profile}>
      <section className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary">
            Engineering control panel
          </p>
          <h1 className="mt-3 text-4xl font-semibold">
            Track tasks, issues, and implementation detail without paid tooling.
          </h1>
          <p className="mt-4 text-base leading-7 text-slate-600">
            DevFlow is optimized for Vercel Hobby and Supabase free tier. Every issue
            persists to PostgreSQL and can be updated from any device.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/issues/new">
            <PlusCircle className="h-5 w-5" />
            Create Issue
          </Link>
        </Button>
      </section>

      <section className="space-y-6">
        <IssueOverview issues={issues} />
        <div className="surface p-6">
          <div className="mb-6 flex flex-col gap-3">
            <h2 className="text-xl font-semibold">Issue Tracker</h2>
            <p className="text-sm text-slate-600">
              Filter by severity or status, then open any record to update its markdown
              description and developer remarks.
            </p>
          </div>
          <IssueFilters
            query={filters.query}
            severity={filters.severity}
            status={filters.status}
            module={filters.module}
            severityOptions={severityOptions}
            statusOptions={statusOptions}
            moduleOptions={moduleOptions}
          />
        </div>
        {issues.length === 0 ? <EmptyState /> : <IssueList issues={issues} />}
      </section>
    </AppShell>
  );
}
