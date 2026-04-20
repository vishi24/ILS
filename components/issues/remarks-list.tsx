import { MessageSquareText } from "lucide-react";

import { formatDate } from "@/lib/utils";
import type { Remark } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function RemarksList({ remarks }: { remarks: Remark[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Developer Logs</CardTitle>
        <CardDescription>
          Timestamped remarks for implementation history, debugging context, and handoffs.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {remarks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
            No remarks yet. Add the first developer log for this issue.
          </div>
        ) : null}
        {remarks.map((remark) => (
          <div key={remark.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <MessageSquareText className="h-4 w-4" />
                {remark.author?.full_name || remark.author?.email || "Workspace user"}
              </div>
              <p className="text-xs text-slate-500">{formatDate(remark.created_at)}</p>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {remark.message}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
