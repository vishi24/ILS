export const roleOptions = ["admin", "manager", "member", "viewer"] as const;
export const issueOptionCategories = ["severity", "status", "module"] as const;

export const roleStyles: Record<(typeof roleOptions)[number], string> = {
  admin: "bg-rose-50 text-rose-700 ring-rose-200",
  manager: "bg-amber-50 text-amber-700 ring-amber-200",
  member: "bg-sky-50 text-sky-700 ring-sky-200",
  viewer: "bg-slate-100 text-slate-700 ring-slate-200"
};

export function getSeverityBadgeClass(value: string) {
  switch (value.toLowerCase()) {
    case "low":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    case "medium":
      return "bg-amber-50 text-amber-700 ring-amber-200";
    case "high":
      return "bg-rose-50 text-rose-700 ring-rose-200";
    default:
      return "bg-slate-100 text-slate-700 ring-slate-200";
  }
}

export function getStatusBadgeClass(value: string) {
  switch (value.toLowerCase()) {
    case "backlog":
      return "bg-slate-100 text-slate-700 ring-slate-200";
    case "in progress":
      return "bg-sky-50 text-sky-700 ring-sky-200";
    case "review":
      return "bg-violet-50 text-violet-700 ring-violet-200";
    case "done":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";
    default:
      return "bg-slate-100 text-slate-700 ring-slate-200";
  }
}
