import { createAdminUserAction } from "@/app/actions/admin";
import { roleOptions } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";

export function CreateUserForm() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Create User</CardTitle>
        <CardDescription>
          Provision a new account, choose the default role, and set an initial password.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={createAdminUserAction} className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full name</Label>
            <Input id="fullName" name="fullName" placeholder="Aisha Khan" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="aisha@company.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Initial password</Label>
            <Input id="password" name="password" type="password" placeholder="Minimum 8 characters" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">Role</Label>
            <NativeSelect id="role" name="role" defaultValue="member">
              {roleOptions.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="md:col-span-2">
            <Button type="submit">Create User</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
