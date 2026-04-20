import { AlertTriangle, ClipboardCheck, GitBranch, ListTodo } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import type { Issue } from "@/lib/types";

export function IssueOverview({ issues }: { issues: Issue[] }) {
  const metrics = [
    {
      label: "Total Issues",
      value: issues.length,
      icon: ListTodo
    },
    {
      label: "High Severity",
      value: issues.filter((issue) => issue.severity === "High").length,
      icon: AlertTriangle
    },
    {
      label: "In Progress",
      value: issues.filter((issue) => issue.status === "In Progress").length,
      icon: GitBranch
    },
    {
      label: "Done",
      value: issues.filter((issue) => issue.status === "Done").length,
      icon: ClipboardCheck
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <Card key={metric.label}>
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-slate-500">{metric.label}</p>
              <p className="mt-2 text-3xl font-semibold text-slate-950">{metric.value}</p>
            </div>
            <div className="rounded-2xl bg-primary/10 p-3 text-primary">
              <metric.icon className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
