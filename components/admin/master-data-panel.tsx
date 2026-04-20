import {
  createDropdownOptionAction,
  toggleDropdownOptionAction,
  updateDropdownOptionAction
} from "@/app/actions/admin";
import { issueOptionCategories } from "@/lib/constants";
import type { DropdownOption } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function MasterDataPanel({ options }: { options: DropdownOption[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Issue Master Data</CardTitle>
        <CardDescription>
          Configure the dropdown values used for severity, status, and module.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <form action={createDropdownOptionAction} className="grid gap-4 rounded-3xl border border-slate-100 bg-slate-50 p-5 md:grid-cols-4">
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <NativeSelect id="category" name="category" defaultValue="module">
              {issueOptionCategories.map((category) => (
                <option key={category} value={category}>
                  {titleCase(category)}
                </option>
              ))}
            </NativeSelect>
          </div>
          <div className="space-y-2">
            <Label htmlFor="value">Value</Label>
            <Input id="value" name="value" placeholder="billing" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="label">Label</Label>
            <Input id="label" name="label" placeholder="Billing" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sortOrder">Sort order</Label>
            <Input id="sortOrder" name="sortOrder" type="number" defaultValue="10" />
          </div>
          <div className="md:col-span-4">
            <Button type="submit">Add Dropdown Option</Button>
          </div>
        </form>

        {issueOptionCategories.map((category) => {
          const categoryOptions = options.filter((option) => option.category === category);

          return (
            <div key={category} className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold">{titleCase(category)}</h3>
                <p className="text-sm text-slate-600">
                  Active and inactive options for the {category} dropdown.
                </p>
              </div>
              <div className="space-y-3">
                {categoryOptions.map((option) => (
                  <div
                    key={option.id}
                    className="grid gap-4 rounded-3xl border border-slate-100 bg-slate-50 p-5 lg:grid-cols-[0.75fr_1fr_0.6fr_0.45fr]"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                        Stored value
                      </p>
                      <p className="font-semibold text-slate-950">{option.value}</p>
                      <p className="text-xs text-slate-500">
                        {option.is_active ? "Active" : "Inactive"}
                      </p>
                    </div>

                    <form action={updateDropdownOptionAction} className="grid gap-3 sm:grid-cols-[1fr_120px_auto]">
                      <input type="hidden" name="optionId" value={option.id} />
                      <Input name="label" defaultValue={option.label} />
                      <Input name="sortOrder" type="number" defaultValue={option.sort_order} />
                      <Button type="submit" variant="outline">
                        Save
                      </Button>
                    </form>

                    <div className="flex items-center text-sm text-slate-500">
                      Order {option.sort_order}
                    </div>

                    <form action={toggleDropdownOptionAction}>
                      <input type="hidden" name="optionId" value={option.id} />
                      <input
                        type="hidden"
                        name="isActive"
                        value={option.is_active ? "false" : "true"}
                      />
                      <Button
                        className="w-full"
                        type="submit"
                        variant={option.is_active ? "destructive" : "secondary"}
                      >
                        {option.is_active ? "Disable" : "Enable"}
                      </Button>
                    </form>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
