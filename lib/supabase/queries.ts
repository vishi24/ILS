import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AdminSummary,
  DropdownOption,
  Issue,
  IssueFilters,
  IssueOptionCategory,
  Remark,
  UserProfile
} from "@/lib/types";

function normalizeSearch(value?: string) {
  return value?.trim() || undefined;
}

export const getSessionUser = cache(async () => {
  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  return user;
});

export async function requireUser() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/auth");
  }

  return user;
}

async function ensureUserProfile(user: User) {
  if (!user.email) {
    return null;
  }

  const adminClient = createSupabaseAdminClient();
  const fullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null;
  const role =
    typeof user.app_metadata?.role === "string"
      ? user.app_metadata.role
      : "member";

  const { data, error } = await adminClient
    .from("users")
    .upsert({
      id: user.id,
      email: user.email,
      full_name: fullName,
      role,
      is_active: true,
      deactivated_at: null
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return (data as UserProfile | null) ?? null;
}

export async function getCurrentProfile() {
  const user = await requireUser();
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  const profile = (data as UserProfile | null) ?? null;

  if (!profile) {
    const recoveredProfile = await ensureUserProfile(user);

    if (!recoveredProfile) {
      redirect("/auth?error=User profile not found. Please sign in again.");
    }

    if (!recoveredProfile.is_active) {
      redirect("/auth?error=Your account has been deactivated. Contact an administrator.");
    }

    return recoveredProfile;
  }

  if (!profile.is_active) {
    redirect("/auth?error=Your account has been deactivated. Contact an administrator.");
  }

  return profile;
}

export async function requireAdmin() {
  const profile = await getCurrentProfile();

  if (profile.role !== "admin") {
    redirect("/");
  }

  return profile;
}

export async function getIssues(filters: IssueFilters = {}) {
  const profile = await getCurrentProfile();
  const supabase = createSupabaseServerClient();
  let query = supabase
    .from("issues")
    .select("*, owner:users!issues_created_by_fkey(*)")
    .order("updated_at", { ascending: false });

  if (profile.role !== "admin") {
    query = query.eq("created_by", profile.id);
  }

  const search = normalizeSearch(filters.query);

  if (filters.status && filters.status !== "All") {
    query = query.eq("status", filters.status);
  }

  if (filters.module && filters.module !== "All") {
    query = query.eq("module", filters.module);
  }

  if (filters.severity && filters.severity !== "All") {
    query = query.eq("severity", filters.severity);
  }

  if (search) {
    query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return ((data as Issue[] | null) ?? []).map((issue) => ({
    ...issue,
    owner: issue.owner ?? null
  }));
}

export async function getIssueById(id: string) {
  const profile = await getCurrentProfile();
  const supabase = createSupabaseServerClient();
  let query = supabase
    .from("issues")
    .select("*, owner:users!issues_created_by_fkey(*)")
    .eq("id", id);

  if (profile.role !== "admin") {
    query = query.eq("created_by", profile.id);
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    notFound();
  }

  return {
    ...(data as Issue),
    owner: (data as Issue).owner ?? null
  };
}

export async function getRemarksForIssue(issueId: string) {
  const profile = await getCurrentProfile();
  const supabase = createSupabaseServerClient();
  let query = supabase
    .from("remarks")
    .select("*, author:users!remarks_user_id_fkey(*)")
    .eq("issue_id", issueId)
    .order("created_at", { ascending: false });

  if (profile.role !== "admin") {
    query = query.eq("user_id", profile.id);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return ((data as Remark[] | null) ?? []).map((remark) => ({
    ...remark,
    author: remark.author ?? null
  }));
}

export async function getAdminUsers() {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return ((data as UserProfile[] | null) ?? []).map((user) => ({
    ...user,
    full_name: user.full_name ?? null,
    deactivated_at: user.deactivated_at ?? null
  }));
}

export async function getAdminSummary(): Promise<AdminSummary> {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();
  const [{ count: totalUsers, error: usersError }, { count: activeUsers, error: activeError }, { count: admins, error: adminsError }, { count: openIssues, error: issuesError }] =
    await Promise.all([
      supabase.from("users").select("*", { count: "exact", head: true }),
      supabase.from("users").select("*", { count: "exact", head: true }).eq("is_active", true),
      supabase.from("users").select("*", { count: "exact", head: true }).eq("role", "admin"),
      supabase.from("issues").select("*", { count: "exact", head: true }).neq("status", "Done")
    ]);

  const error = usersError || activeError || adminsError || issuesError;

  if (error) {
    throw new Error(error.message);
  }

  return {
    totalUsers: totalUsers ?? 0,
    activeUsers: activeUsers ?? 0,
    admins: admins ?? 0,
    openIssues: openIssues ?? 0
  };
}

export async function getIssueDropdownOptions(category: IssueOptionCategory) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("dropdown_options")
    .select("*")
    .eq("category", category)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("label", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data as DropdownOption[] | null) ?? [];
}

export async function getIssueDropdownOptionMap() {
  const [severityOptions, statusOptions, moduleOptions] = await Promise.all([
    getIssueDropdownOptions("severity"),
    getIssueDropdownOptions("status"),
    getIssueDropdownOptions("module")
  ]);

  return {
    severityOptions,
    statusOptions,
    moduleOptions
  };
}

export async function getAdminDropdownOptions() {
  await requireAdmin();
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("dropdown_options")
    .select("*")
    .order("category", { ascending: true })
    .order("sort_order", { ascending: true })
    .order("label", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data as DropdownOption[] | null) ?? [];
}
