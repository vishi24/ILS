import Link from "next/link";

import { createIssueAction, updateIssueAction } from "@/app/actions/issues";
import type { DropdownOption, Issue } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

export function IssueForm({
  issue,
  error,
  severityOptions,
  statusOptions,
  moduleOptions
}: {
  issue?: Issue;
  error?: string;
  severityOptions: DropdownOption[];
  statusOptions: DropdownOption[];
  moduleOptions: DropdownOption[];
}) {
  const action = issue ? updateIssueAction.bind(null, issue.id) : createIssueAction;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{issue ? "Edit Issue" : "Create Issue"}</CardTitle>
        <CardDescription>
          Capture the scope, current severity, workflow state, and expected completion date.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error ? (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}
        <form action={action} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="API rate limit bug in billing sync"
                defaultValue={issue?.title}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="severity">Severity</Label>
              <NativeSelect
                id="severity"
                name="severity"
                defaultValue={issue?.severity ?? severityOptions[0]?.value}
              >
                {severityOptions.map((option) => (
                  <option key={option.id} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <NativeSelect
                id="status"
                name="status"
                defaultValue={issue?.status ?? statusOptions[0]?.value}
              >
                {statusOptions.map((option) => (
                  <option key={option.id} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="module">Module</Label>
              <NativeSelect
                id="module"
                name="module"
                defaultValue={issue?.module ?? moduleOptions[0]?.value}
              >
                {moduleOptions.map((option) => (
                  <option key={option.id} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="expectedCompletion">Expected completion</Label>
              <Input
                id="expectedCompletion"
                name="expectedCompletion"
                type="date"
                defaultValue={issue?.expected_completion?.slice(0, 10)}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Markdown description</Label>
              <Textarea
                id="description"
                name="description"
                rows={12}
                placeholder={"## Summary\nDescribe the bug, task, or feature.\n\n## Acceptance Criteria\n- ..."}
                defaultValue={issue?.description}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="submit">{issue ? "Save Changes" : "Create Issue"}</Button>
            <Button asChild variant="outline">
              <Link href={issue ? `/issues/${issue.id}` : "/"}>Cancel</Link>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
