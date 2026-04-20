import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { Layers3, Pencil, Trash2 } from "lucide-react";

import { deleteIssueAction } from "@/app/actions/issues";
import { getSeverityBadgeClass, getStatusBadgeClass } from "@/lib/constants";
import { formatDate, formatDateOnly } from "@/lib/utils";
import type { Issue } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function IssueDetail({ issue }: { issue: Issue }) {
  return (
    <Card>
      <CardHeader className="gap-4 border-b border-slate-100">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className={getSeverityBadgeClass(issue.severity)}>{issue.severity}</Badge>
              <Badge className={getStatusBadgeClass(issue.status)}>{issue.status}</Badge>
              <Badge className="bg-cyan-50 text-cyan-700 ring-cyan-200">{issue.module}</Badge>
            </div>
            <div>
              <CardTitle className="text-3xl">{issue.title}</CardTitle>
              <CardDescription className="mt-2 max-w-2xl">
                Created {formatDate(issue.created_at)}. Last updated {formatDate(issue.updated_at)}.
              </CardDescription>
            </div>
          </div>
          <div className="flex gap-3">
            <Button asChild variant="secondary">
              <Link href={`/issues/${issue.id}/edit`}>
                <Pencil className="h-4 w-4" />
                Edit
              </Link>
            </Button>
            <form action={deleteIssueAction}>
              <input type="hidden" name="issueId" value={issue.id} />
              <Button type="submit" variant="destructive">
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </form>
          </div>
        </div>
      </CardHeader>
      <CardContent className="grid gap-8 p-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div>
          <h3 className="mb-4 text-lg font-semibold">Description</h3>
          <article className="markdown">
            <ReactMarkdown>{issue.description}</ReactMarkdown>
          </article>
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-700">Expected completion</p>
            <p className="mt-2 text-sm text-slate-600">
              {formatDateOnly(issue.expected_completion)}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <Layers3 className="h-4 w-4" />
              Module
            </p>
            <p className="mt-2 text-sm text-slate-600">{issue.module}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-700">Created by</p>
            <p className="mt-2 text-sm text-slate-600">
              {issue.owner?.full_name || issue.owner?.email || "Workspace user"}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-medium text-slate-700">Workflow note</p>
            <p className="mt-2 text-sm text-slate-600">
              Use remarks below to maintain a timestamped implementation trail.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
