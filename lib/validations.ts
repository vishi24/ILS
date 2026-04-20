import { z } from "zod";

import { issueOptionCategories, roleOptions } from "@/lib/constants";

export const issueSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters long."),
  severity: z.string().min(1, "Select a severity."),
  status: z.string().min(1, "Select a status."),
  module: z.string().min(1, "Select a module."),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters long."),
  expectedCompletion: z.string().optional()
});

export const remarkSchema = z.object({
  issueId: z.string().uuid(),
  message: z.string().min(2, "Remark cannot be empty.")
});

export const authSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters long."),
  fullName: z.string().optional()
});

export const adminCreateUserSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters long."),
  fullName: z.string().min(2, "Full name must be at least 2 characters long."),
  role: z.enum(roleOptions)
});

export const adminUpdateRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(roleOptions)
});

export const adminToggleUserSchema = z.object({
  userId: z.string().uuid(),
  isActive: z.enum(["true", "false"])
});

export const adminResetPasswordSchema = z.object({
  userId: z.string().uuid(),
  password: z.string().min(8, "Password must be at least 8 characters long.")
});

export const dropdownOptionSchema = z.object({
  category: z.enum(issueOptionCategories),
  value: z
    .string()
    .min(2, "Value must be at least 2 characters long.")
    .max(50, "Value must be at most 50 characters long."),
  label: z
    .string()
    .min(2, "Label must be at least 2 characters long.")
    .max(80, "Label must be at most 80 characters long."),
  sortOrder: z.coerce.number().int().min(0).max(999)
});

export const updateDropdownOptionSchema = z.object({
  optionId: z.string().uuid(),
  label: z
    .string()
    .min(2, "Label must be at least 2 characters long.")
    .max(80, "Label must be at most 80 characters long."),
  sortOrder: z.coerce.number().int().min(0).max(999)
});

export const toggleDropdownOptionSchema = z.object({
  optionId: z.string().uuid(),
  isActive: z.enum(["true", "false"])
});

export type IssueInput = z.infer<typeof issueSchema>;
export type RemarkInput = z.infer<typeof remarkSchema>;
export type AuthInput = z.infer<typeof authSchema>;
export type AdminCreateUserInput = z.infer<typeof adminCreateUserSchema>;
