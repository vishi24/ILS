"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/queries";
import {
  adminCreateUserSchema,
  adminResetPasswordSchema,
  adminToggleUserSchema,
  adminUpdateRoleSchema,
  dropdownOptionSchema,
  toggleDropdownOptionSchema,
  updateDropdownOptionSchema
} from "@/lib/validations";

function adminRedirect(message: string): never {
  redirect(`/admin?message=${encodeURIComponent(message)}`);
}

function adminErrorRedirect(message: string): never {
  redirect(`/admin?error=${encodeURIComponent(message)}`);
}

export async function createAdminUserAction(formData: FormData) {
  await requireAdmin();

  const parsed = adminCreateUserSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
    role: formData.get("role")
  });

  if (!parsed.success) {
    adminErrorRedirect(parsed.error.issues[0].message);
  }
  const values = parsed.data;

  const adminClient = createSupabaseAdminClient();

  const { data, error } = await adminClient.auth.admin.createUser({
    email: values.email,
    password: values.password,
    email_confirm: true,
    user_metadata: {
      full_name: values.fullName
    },
    app_metadata: {
      role: values.role
    }
  });

  if (error || !data.user) {
    adminErrorRedirect(error?.message ?? "Unable to create user.");
  }
  const createdUser = data.user;

  const { error: profileError } = await adminClient
    .from("users")
    .upsert({
      id: createdUser.id,
      email: values.email,
      full_name: values.fullName,
      role: values.role,
      is_active: true,
      deactivated_at: null
    })
    .select("id")
    .single();

  if (profileError) {
    adminErrorRedirect(profileError.message);
  }

  revalidatePath("/admin");
  adminRedirect("User created successfully.");
}

export async function updateUserRoleAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = adminUpdateRoleSchema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role")
  });

  if (!parsed.success) {
    adminErrorRedirect(parsed.error.issues[0].message);
  }
  const values = parsed.data;

  const dbClient = createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();

  const { error: profileError } = await dbClient
    .from("users")
    .update({ role: values.role })
    .eq("id", values.userId);

  if (profileError) {
    adminErrorRedirect(profileError.message);
  }

  const { error: authError } = await adminClient.auth.admin.updateUserById(
    values.userId,
    {
      app_metadata: {
        role: values.role
      }
    }
  );

  if (authError) {
    adminErrorRedirect(authError.message);
  }

  revalidatePath("/admin");
  if (admin.id === values.userId) {
    revalidatePath("/");
  }
  adminRedirect("User role updated.");
}

export async function toggleUserActiveAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = adminToggleUserSchema.safeParse({
    userId: formData.get("userId"),
    isActive: formData.get("isActive")
  });

  if (!parsed.success) {
    adminErrorRedirect(parsed.error.issues[0].message);
  }
  const values = parsed.data;

  if (admin.id === values.userId && values.isActive === "false") {
    adminErrorRedirect("You cannot deactivate your own administrator account.");
  }

  const nextActiveState = values.isActive === "true";
  const dbClient = createSupabaseServerClient();

  const { error } = await dbClient
    .from("users")
    .update({
      is_active: nextActiveState,
      deactivated_at: nextActiveState ? null : new Date().toISOString()
    })
    .eq("id", values.userId);

  if (error) {
    adminErrorRedirect(error.message);
  }

  revalidatePath("/admin");
  adminRedirect(nextActiveState ? "User reactivated." : "User deactivated.");
}

export async function resetUserPasswordAction(formData: FormData) {
  const admin = await requireAdmin();
  const parsed = adminResetPasswordSchema.safeParse({
    userId: formData.get("userId"),
    password: formData.get("password")
  });

  if (!parsed.success) {
    adminErrorRedirect(parsed.error.issues[0].message);
  }
  const values = parsed.data;

  if (admin.id === values.userId) {
    adminErrorRedirect("Use your own profile flow to change your password.");
  }

  const adminClient = createSupabaseAdminClient();
  const { error } = await adminClient.auth.admin.updateUserById(values.userId, {
    password: values.password
  });

  if (error) {
    adminErrorRedirect(error.message);
  }

  revalidatePath("/admin");
  adminRedirect("User password updated.");
}

export async function createDropdownOptionAction(formData: FormData) {
  await requireAdmin();

  const parsed = dropdownOptionSchema.safeParse({
    category: formData.get("category"),
    value: formData.get("value"),
    label: formData.get("label"),
    sortOrder: formData.get("sortOrder")
  });

  if (!parsed.success) {
    adminErrorRedirect(parsed.error.issues[0].message);
  }

  const values = parsed.data;
  const adminClient = createSupabaseAdminClient();
  const { error } = await adminClient.from("dropdown_options").insert({
    category: values.category,
    value: values.value.trim(),
    label: values.label.trim(),
    sort_order: values.sortOrder,
    is_active: true
  });

  if (error) {
    adminErrorRedirect(error.message);
  }

  revalidatePath("/admin");
  adminRedirect(`${values.category} option created.`);
}

export async function updateDropdownOptionAction(formData: FormData) {
  await requireAdmin();

  const parsed = updateDropdownOptionSchema.safeParse({
    optionId: formData.get("optionId"),
    label: formData.get("label"),
    sortOrder: formData.get("sortOrder")
  });

  if (!parsed.success) {
    adminErrorRedirect(parsed.error.issues[0].message);
  }

  const values = parsed.data;
  const adminClient = createSupabaseAdminClient();
  const { error } = await adminClient
    .from("dropdown_options")
    .update({
      label: values.label.trim(),
      sort_order: values.sortOrder
    })
    .eq("id", values.optionId);

  if (error) {
    adminErrorRedirect(error.message);
  }

  revalidatePath("/admin");
  adminRedirect("Dropdown option updated.");
}

export async function toggleDropdownOptionAction(formData: FormData) {
  await requireAdmin();

  const parsed = toggleDropdownOptionSchema.safeParse({
    optionId: formData.get("optionId"),
    isActive: formData.get("isActive")
  });

  if (!parsed.success) {
    adminErrorRedirect(parsed.error.issues[0].message);
  }

  const values = parsed.data;
  const adminClient = createSupabaseAdminClient();
  const { error } = await adminClient
    .from("dropdown_options")
    .update({
      is_active: values.isActive === "true"
    })
    .eq("id", values.optionId);

  if (error) {
    adminErrorRedirect(error.message);
  }

  revalidatePath("/admin");
  adminRedirect(values.isActive === "true" ? "Dropdown option activated." : "Dropdown option deactivated.");
}
