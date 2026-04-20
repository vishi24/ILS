"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { issueSchema, remarkSchema } from "@/lib/validations";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  getCurrentProfile,
  getIssueById,
  getIssueDropdownOptionMap
} from "@/lib/supabase/queries";

async function validateIssueOptionSelections(values: {
  severity: string;
  status: string;
  module: string;
}) {
  const { severityOptions, statusOptions, moduleOptions } = await getIssueDropdownOptionMap();

  if (!severityOptions.some((option) => option.value === values.severity)) {
    redirect("/issues/new?error=Invalid severity selection.");
  }

  if (!statusOptions.some((option) => option.value === values.status)) {
    redirect("/issues/new?error=Invalid status selection.");
  }

  if (!moduleOptions.some((option) => option.value === values.module)) {
    redirect("/issues/new?error=Invalid module selection.");
  }
}

export async function createIssueAction(formData: FormData) {
  const user = await getCurrentProfile();
  const parsed = issueSchema.safeParse({
    title: formData.get("title"),
    severity: formData.get("severity"),
    status: formData.get("status"),
    module: formData.get("module"),
    description: formData.get("description"),
    expectedCompletion: formData.get("expectedCompletion")
  });

  if (!parsed.success) {
    redirect(`/issues/new?error=${encodeURIComponent(parsed.error.issues[0].message)}`);
  }
  await validateIssueOptionSelections(parsed.data);

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("issues")
    .insert({
      title: parsed.data.title,
      severity: parsed.data.severity,
      status: parsed.data.status,
      module: parsed.data.module,
      description: parsed.data.description,
      expected_completion: parsed.data.expectedCompletion || null,
      created_by: user.id
    })
    .select("id")
    .single();

  if (error) {
    redirect(`/issues/new?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/");
  redirect(`/issues/${data.id}`);
}

export async function updateIssueAction(issueId: string, formData: FormData) {
  const user = await getCurrentProfile();
  const parsed = issueSchema.safeParse({
    title: formData.get("title"),
    severity: formData.get("severity"),
    status: formData.get("status"),
    module: formData.get("module"),
    description: formData.get("description"),
    expectedCompletion: formData.get("expectedCompletion")
  });

  if (!parsed.success) {
    redirect(
      `/issues/${issueId}/edit?error=${encodeURIComponent(parsed.error.issues[0].message)}`
    );
  }
  const { severityOptions, statusOptions, moduleOptions } = await getIssueDropdownOptionMap();

  if (!severityOptions.some((option) => option.value === parsed.data.severity)) {
    redirect(`/issues/${issueId}/edit?error=Invalid severity selection.`);
  }

  if (!statusOptions.some((option) => option.value === parsed.data.status)) {
    redirect(`/issues/${issueId}/edit?error=Invalid status selection.`);
  }

  if (!moduleOptions.some((option) => option.value === parsed.data.module)) {
    redirect(`/issues/${issueId}/edit?error=Invalid module selection.`);
  }

  const supabase = createSupabaseServerClient();
  let query = supabase.from("issues").update({
    title: parsed.data.title,
    severity: parsed.data.severity,
    status: parsed.data.status,
    module: parsed.data.module,
    description: parsed.data.description,
    expected_completion: parsed.data.expectedCompletion || null
  }).eq("id", issueId);

  if (user.role !== "admin") {
    query = query.eq("created_by", user.id);
  }

  const { error } = await query;

  if (error) {
    redirect(`/issues/${issueId}/edit?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/");
  revalidatePath(`/issues/${issueId}`);
  redirect(`/issues/${issueId}`);
}

export async function deleteIssueAction(formData: FormData) {
  const user = await getCurrentProfile();
  const issueId = String(formData.get("issueId"));
  const supabase = createSupabaseServerClient();

  let query = supabase.from("issues").delete().eq("id", issueId);

  if (user.role !== "admin") {
    query = query.eq("created_by", user.id);
  }

  const { error } = await query;

  if (error) {
    redirect(`/issues/${issueId}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/");
  redirect("/");
}

export async function addRemarkAction(formData: FormData) {
  const user = await getCurrentProfile();
  const parsed = remarkSchema.safeParse({
    issueId: formData.get("issueId"),
    message: formData.get("message")
  });

  if (!parsed.success) {
    redirect(
      `/issues/${formData.get("issueId")}?error=${encodeURIComponent(
        parsed.error.issues[0].message
      )}`
    );
  }

  const supabase = createSupabaseServerClient();
  await getIssueById(parsed.data.issueId);
  const { error } = await supabase.from("remarks").insert({
    issue_id: parsed.data.issueId,
    message: parsed.data.message,
    user_id: user.id
  });

  if (error) {
    redirect(`/issues/${parsed.data.issueId}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath(`/issues/${parsed.data.issueId}`);
  redirect(`/issues/${parsed.data.issueId}`);
}
