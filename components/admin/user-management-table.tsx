import {
  resetUserPasswordAction,
  toggleUserActiveAction,
  updateUserRoleAction
} from "@/app/actions/admin";
import { roleOptions, roleStyles } from "@/lib/constants";
import type { UserProfile } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";

export function UserManagementTable({
  users,
  currentUserId
}: {
  users: UserProfile[];
  currentUserId: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>User Administration</CardTitle>
        <CardDescription>
          Assign roles, deactivate accounts, and reset passwords from one place.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {users.map((user) => (
          <div
            key={user.id}
            className="grid gap-4 rounded-3xl border border-slate-100 bg-slate-50 p-5 xl:grid-cols-[1.2fr_0.7fr_0.8fr_0.9fr]"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-slate-950">
                  {user.full_name || "Unnamed user"}
                </p>
                <Badge className={roleStyles[user.role]}>{user.role}</Badge>
                {!user.is_active ? (
                  <Badge className="bg-slate-200 text-slate-700 ring-slate-300">
                    inactive
                  </Badge>
                ) : null}
                {user.id === currentUserId ? (
                  <Badge className="bg-primary/10 text-primary ring-primary/20">
                    current admin
                  </Badge>
                ) : null}
              </div>
              <p className="text-sm text-slate-600">{user.email}</p>
              <p className="text-xs text-slate-500">
                Created {formatDate(user.created_at)}
                {user.deactivated_at ? ` | Deactivated ${formatDate(user.deactivated_at)}` : ""}
              </p>
            </div>

            <form action={updateUserRoleAction} className="space-y-2">
              <input type="hidden" name="userId" value={user.id} />
              <label className="text-sm font-medium text-slate-700">Role</label>
              <NativeSelect name="role" defaultValue={user.role}>
                {roleOptions.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </NativeSelect>
              <Button className="w-full" type="submit" variant="outline">
                Save Role
              </Button>
            </form>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Access</label>
              <form action={toggleUserActiveAction}>
                <input type="hidden" name="userId" value={user.id} />
                <input type="hidden" name="isActive" value={user.is_active ? "false" : "true"} />
                <Button
                  className="w-full"
                  type="submit"
                  variant={user.is_active ? "destructive" : "secondary"}
                >
                  {user.is_active ? "Deactivate" : "Reactivate"}
                </Button>
              </form>
            </div>

            <form action={resetUserPasswordAction} className="space-y-2">
              <input type="hidden" name="userId" value={user.id} />
              <label className="text-sm font-medium text-slate-700">Reset password</label>
              <Input name="password" type="password" placeholder="New temporary password" />
              <Button className="w-full" type="submit">
                Change Password
              </Button>
            </form>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
