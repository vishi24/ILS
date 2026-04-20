import { ShieldCheck, UserCheck, UserCog, Users } from "lucide-react";

import type { AdminSummary } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";

export function AdminOverview({ summary }: { summary: AdminSummary }) {
  const metrics = [
    { label: "Total Users", value: summary.totalUsers, icon: Users },
    { label: "Active Users", value: summary.activeUsers, icon: UserCheck },
    { label: "Admins", value: summary.admins, icon: ShieldCheck },
    { label: "Open Issues", value: summary.openIssues, icon: UserCog }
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
