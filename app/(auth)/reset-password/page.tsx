"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  IconArrowLeft,
  IconArrowRight,
  IconKey,
  IconLock,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!token) {
      toast.error("Reset token is missing.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/v1/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to reset password");
      }

      toast.success("Password updated", {
        description: "You can now sign in with your new password.",
      });

      router.push("/login");
    } catch (error) {
      toast.error("Reset failed", {
        description:
          error instanceof Error ? error.message : "Unable to reset password",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      <section className="relative overflow-hidden rounded-4xl border border-border bg-card/82 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8 dark:bg-card/92 dark:shadow-[0_30px_90px_rgba(8,10,18,0.58)]">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/15 blur-[100px] -z-10 rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 blur-[100px] -z-10 rounded-full -translate-x-1/2 translate-y-1/2 pointer-events-none" />

        <div className="relative z-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <IconKey size={24} />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            Reset Password
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
            Choose a new password
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-foreground/70">
            Set a fresh password for your account. This reset link is valid for
            a limited time only.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <PasswordField
              label="New Password"
              value={password}
              onChange={setPassword}
              placeholder="Minimum 8 characters"
            />
            <PasswordField
              label="Confirm Password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Repeat your new password"
            />

            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-semibold tracking-wide transition-all",
                "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70",
              )}
            >
              {isLoading ? "Updating..." : "Save New Password"}
              <IconArrowRight size={18} />
            </button>
          </form>

          <div className="mt-8 border-t border-border pt-6">
            <Link
              href="/login"
              className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-foreground/70 transition-colors hover:text-foreground"
            >
              <IconArrowLeft size={18} />
              Back to login
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold tracking-tight text-foreground/85">
        {label}
      </span>
      <div className="group flex items-center rounded-3xl border border-border bg-background shadow-sm transition-all focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
        <div className="pl-4 text-foreground/40 transition-colors group-focus-within:text-primary">
          <IconLock size={18} stroke={1.8} />
        </div>
        <input
          type="password"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full bg-transparent px-3 py-3.5 text-sm font-medium text-foreground placeholder:text-foreground/30 focus:outline-none"
        />
      </div>
    </label>
  );
}
