"use client";

import { Search } from "lucide-react";

import { useIssueFilters } from "@/hooks/use-issue-filters";
import { Input } from "@/components/ui/input";
import type { DropdownOption } from "@/lib/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function IssueFilters({
  query,
  severity,
  status,
  module,
  severityOptions,
  statusOptions,
  moduleOptions
}: {
  query?: string;
  severity?: string;
  status?: string;
  module?: string;
  severityOptions: DropdownOption[];
  statusOptions: DropdownOption[];
  moduleOptions: DropdownOption[];
}) {
  const { isPending, updateFilters } = useIssueFilters();

  return (
    <div className="grid gap-4 lg:grid-cols-[1.5fr_repeat(3,minmax(0,220px))]">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          defaultValue={query}
          className="pl-9"
          placeholder="Search by title or description"
          onChange={(event) => updateFilters({ query: event.target.value })}
        />
      </div>

      <Select
        defaultValue={severity ?? "All"}
        onValueChange={(value) => updateFilters({ severity: value })}
      >
        <SelectTrigger disabled={isPending}>
          <SelectValue placeholder="Severity" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Severities</SelectItem>
          {severityOptions.map((option) => (
            <SelectItem key={option.id} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        defaultValue={status ?? "All"}
        onValueChange={(value) => updateFilters({ status: value })}
      >
        <SelectTrigger disabled={isPending}>
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Statuses</SelectItem>
          {statusOptions.map((option) => (
            <SelectItem key={option.id} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        defaultValue={module ?? "All"}
        onValueChange={(value) => updateFilters({ module: value })}
      >
        <SelectTrigger disabled={isPending}>
          <SelectValue placeholder="Module" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="All">All Modules</SelectItem>
          {moduleOptions.map((option) => (
            <SelectItem key={option.id} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
