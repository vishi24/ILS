import { issueOptionCategories, roleOptions } from "@/lib/constants";

export type UserRole = (typeof roleOptions)[number];
export type IssueOptionCategory = (typeof issueOptionCategories)[number];

export type UserProfile = {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
  updated_at?: string;
  role: UserRole;
  is_active: boolean;
  deactivated_at: string | null;
};

export type Issue = {
  id: string;
  title: string;
  description: string;
  severity: string;
  status: string;
  module: string;
  expected_completion: string | null;
  created_at: string;
  updated_at: string;
  created_by: string;
  owner?: UserProfile | null;
};

export type Remark = {
  id: string;
  issue_id: string;
  message: string;
  created_at: string;
  user_id: string;
  author?: UserProfile | null;
};

export type IssueFilters = {
  query?: string;
  severity?: string;
  status?: string;
  module?: string;
};

export type DropdownOption = {
  id: string;
  category: IssueOptionCategory;
  value: string;
  label: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type AdminSummary = {
  totalUsers: number;
  activeUsers: number;
  admins: number;
  openIssues: number;
};
