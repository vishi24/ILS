import Link from "next/link";
import { ArrowUpRight, CalendarClock, Clock3, Layers3 } from "lucide-react";

import { getSeverityBadgeClass, getStatusBadgeClass } from "@/lib/constants";
import { formatDate, formatDateOnly } from "@/lib/utils";
import type { Issue } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export function IssueList({ issues }: { issues: Issue[] }) {
  return (
    <div className="grid gap-4">
      {issues.map((issue) => (
        <Link key={issue.id} href={`/issues/${issue.id}`}>
          <Card className="transition-transform duration-200 hover:-translate-y-0.5">
            <CardContent className="flex flex-col gap-4 p-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className={getSeverityBadgeClass(issue.severity)}>{issue.severity}</Badge>
                  <Badge className={getStatusBadgeClass(issue.status)}>{issue.status}</Badge>
                  <Badge className="bg-cyan-50 text-cyan-700 ring-cyan-200">{issue.module}</Badge>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">{issue.title}</h3>
                  <p className="mt-1 line-clamp-2 max-w-2xl text-sm text-slate-600">
                    {issue.description}
                  </p>
                </div>
              </div>

              <div className="grid gap-3 text-sm text-slate-500 sm:grid-cols-3 lg:min-w-[420px]">
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="flex items-center gap-2 font-medium text-slate-700">
                    <CalendarClock className="h-4 w-4" />
                    Expected
                  </p>
                  <p className="mt-1">{formatDateOnly(issue.expected_completion)}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="flex items-center gap-2 font-medium text-slate-700">
                    <Clock3 className="h-4 w-4" />
                    Updated
                  </p>
                  <p className="mt-1">{formatDate(issue.updated_at)}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="flex items-center gap-2 font-medium text-slate-700">
                    <Layers3 className="h-4 w-4" />
                    Module
                  </p>
                  <p className="mt-1">{issue.module}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-3">
                  <p className="flex items-center gap-2 font-medium text-slate-700">
                    <ArrowUpRight className="h-4 w-4" />
                    Open
                  </p>
                  <p className="mt-1">Inspect details</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
