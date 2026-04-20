import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="page-grid flex min-h-screen items-center">
      <div className="container">
        <div className="surface mx-auto max-w-xl p-8 text-center">
          <p className="text-sm font-medium uppercase tracking-[0.24em] text-primary">
            Not Found
          </p>
          <h1 className="mt-4 text-3xl font-semibold">The requested issue could not be found.</h1>
          <p className="mt-4 text-slate-600">
            The issue may have been deleted, or the current user does not have access to it.
          </p>
          <div className="mt-6">
            <Button asChild>
              <Link href="/">Return to dashboard</Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
