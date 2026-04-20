import Link from "next/link";
import { PlusCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function EmptyState() {
  return (
    <Card className="border-dashed">
      <CardHeader className="text-center">
        <CardTitle>No issues yet</CardTitle>
        <CardDescription>
          Create your first task to start tracking progress, blockers, and delivery dates.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center">
        <Button asChild>
          <Link href="/issues/new">
            <PlusCircle className="h-4 w-4" />
            New Issue
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
