import { ArrowRight, Lock, UserCircle2 } from "lucide-react";

import { signInAction, signUpAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuthCard({
  error,
  message
}: {
  error?: string;
  message?: string;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <Card className="overflow-hidden">
        <CardHeader className="space-y-4">
          <div className="inline-flex w-fit items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            Zero-cost engineering workflow
          </div>
          <CardTitle className="text-3xl">Ship cleanly with DevFlow</CardTitle>
          <CardDescription className="max-w-xl text-base leading-7">
            Track backlog, active work, review cycles, and implementation notes in one
            professional dashboard backed by Supabase PostgreSQL.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">Markdown-ready issues</p>
            <p className="mt-2 text-sm text-slate-600">
              Capture technical detail without flattening context.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">Developer logs</p>
            <p className="mt-2 text-sm text-slate-600">
              Keep timestamped implementation remarks on every issue.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-900">Deploy free</p>
            <p className="mt-2 text-sm text-slate-600">
              Built for Supabase free tier and Vercel Hobby.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Access your workspace</CardTitle>
          <CardDescription>
            Use email/password authentication via Supabase Auth.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          ) : null}
          {message ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              {message}
            </div>
          ) : null}

          <form action={signInAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="signin-email">Email</Label>
              <Input id="signin-email" name="email" type="email" placeholder="name@company.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signin-password">Password</Label>
              <Input id="signin-password" name="password" type="password" placeholder="********" />
            </div>
            <Button className="w-full" type="submit">
              <Lock className="h-4 w-4" />
              Sign In
            </Button>
          </form>

          <div className="h-px bg-slate-200" />

          <form action={signUpAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="signup-name">Full name</Label>
              <Input id="signup-name" name="fullName" placeholder="Dev User" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-email">Email</Label>
              <Input id="signup-email" name="email" type="email" placeholder="name@company.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="signup-password">Password</Label>
              <Input id="signup-password" name="password" type="password" placeholder="Minimum 6 characters" />
            </div>
            <Button className="w-full" variant="secondary" type="submit">
              <UserCircle2 className="h-4 w-4" />
              Create Account
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
