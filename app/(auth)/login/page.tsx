"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconArrowRight,
  IconEye,
  IconEyeOff,
  IconLock,
  IconUser,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { cn } from "@/lib/utils";

const GOOGLE_PREFILL_KEY = "future-billing-google-prefill";
const REMEMBERED_IDENTIFIER_KEY = "future-billing-remembered-identifier";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState(() => {
    const rememberedIdentifier =
      typeof window === "undefined"
        ? ""
        : window.localStorage.getItem(REMEMBERED_IDENTIFIER_KEY) || "";

    return {
      identifier: rememberedIdentifier,
      password: "",
      remember: Boolean(rememberedIdentifier),
    };
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!formData.identifier || !formData.password) {
      toast.error("Please enter your email or username and password.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.identifier,
          password: formData.password,
          remember: formData.remember,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Invalid credentials");
      }

      if (formData.remember) {
        window.localStorage.setItem(
          REMEMBERED_IDENTIFIER_KEY,
          formData.identifier,
        );
      } else {
        window.localStorage.removeItem(REMEMBERED_IDENTIFIER_KEY);
      }

      toast.success("Welcome back", {
        description: "Authentication successful. Opening your dashboard...",
      });

      router.push(result.redirectTo || "/dashboard");
      router.refresh();
    } catch (error) {
      toast.error("Authentication failed", {
        description:
          error instanceof Error
            ? error.message
            : "Please verify your login details.",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto my-12 lg:my-0 w-full overflow-hidden rounded-[2.5rem] border border-border bg-card/82 dark:bg-card/92 shadow-[0_24px_80px_rgba(15,23,42,0.08)] dark:shadow-[0_28px_90px_rgba(8,10,18,0.58)] backdrop-blur-xl">
      <div className="grid lg:grid-cols-2">
        {/* Left Panel: Visual/Brand */}
        <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-primary/5 p-12 lg:p-16 border-r border-border/50">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/15 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 blur-[100px] rounded-full -translate-x-1/2 translate-y-1/2 pointer-events-none" />

          <div className="relative z-10 mt-8">
            <h1 className="text-4xl font-medium tracking-wide text-foreground">
              Future Billing
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-foreground/70 max-w-sm">
              The premium, all-in-one ISP & Hotspot management ecosystem
              designed to scale your network effortlessly.
            </p>
          </div>

          <div className="relative z-10 mb-8">
            <blockquote className="space-y-4 rounded-4xl border border-primary/20 bg-background/60 p-8 backdrop-blur-md shadow-lg shadow-background/5">
              <p className="text-sm font-medium leading-[1.8] text-foreground/80">
                “Managing automated PPPoE payments and Hotspot vouchers used to
                be chaotic. Now, it runs itself.”
              </p>
              <footer className="text-xs font-medium text-primary uppercase tracking-[0.2em]">
                — Network Admin
              </footer>
            </blockquote>
          </div>
        </div>

        {/* Right Panel: Action */}
        <div className="flex flex-col justify-center py-8 px-4 sm:py-12 lg:p-16 relative">
          <div className="absolute top-6 right-8 w-64 h-64 bg-primary/10 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none lg:hidden" />

          <div className="mb-10">
            <p
              className={cn(
                "text-xs font-medium uppercase tracking-[0.3em] text-primary",
              )}
            >
              Sign In
            </p>
            <h2
              className={cn(
                "mt-3 text-3xl font-medium tracking-wide text-foreground",
              )}
            >
              Welcome back
            </h2>
            <p
              className={cn(
                "mt-3 text-[15px] leading-relaxed text-foreground/70",
              )}
            >
              Use your email, username, or Google account to continue into
              Future Billing.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <GoogleAuthButton
              mode="login"
              disabled={isLoading}
              className={cn(
                "flex w-full items-center justify-center gap-3 rounded-[1.25rem] border px-4 py-3 text-[15px] font-medium shadow-sm transition-all",
                "border-border bg-background hover:border-primary/50 hover:bg-primary/5 text-foreground/80 hover:text-foreground",
              )}
              label="Continue with Google"
              onSuccess={(result) => {
                toast.success("Welcome back", {
                  description: "Google authentication successful.",
                });
                router.push(result.redirectTo || "/dashboard");
                router.refresh();
              }}
              onError={(message, result) => {
                if (result?.requiresOnboarding && result.profile) {
                  window.sessionStorage.setItem(
                    GOOGLE_PREFILL_KEY,
                    JSON.stringify(result.profile),
                  );
                  toast.info("Finish sign up to continue", {
                    description:
                      "This Google account still needs onboarding before it can sign in.",
                  });
                  router.push("/register");
                  return;
                }
                toast.error("Google authentication failed", {
                  description: message,
                });
              }}
            />

            <div className="flex items-center gap-4 py-2">
              <div className={cn("h-px flex-1 bg-border/80")} />
              <span
                className={cn(
                  "text-[11px] font-medium uppercase tracking-wide text-foreground/40",
                )}
              >
                or
              </span>
              <div className={cn("h-px flex-1 bg-border/80")} />
            </div>

            <AuthField
              label="Email or Username"
              icon={<IconUser size={18} stroke={2} />}
              inputProps={{
                type: "text",
                placeholder: "thefutureoptics@gmail.com",
                value: formData.identifier,
                onChange: (event) =>
                  setFormData({ ...formData, identifier: event.target.value }),
                required: true,
                disabled: isLoading,
                autoComplete: "username",
              }}
            />

            <AuthField
              label="Password"
              icon={<IconLock size={18} stroke={2} />}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className={cn(
                    "cursor-pointer rounded-full p-1 transition-colors text-foreground/40 hover:text-foreground/80",
                  )}
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <IconEyeOff size={18} stroke={2} />
                  ) : (
                    <IconEye size={18} stroke={2} />
                  )}
                </button>
              }
              inputProps={{
                type: showPassword ? "text" : "password",
                placeholder: "Enter your password",
                value: formData.password,
                onChange: (event) =>
                  setFormData({ ...formData, password: event.target.value }),
                required: true,
                disabled: isLoading,
                autoComplete: "current-password",
              }}
            />

            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between py-2">
              <label className="inline-flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.remember}
                  onChange={(event) =>
                    setFormData({ ...formData, remember: event.target.checked })
                  }
                  className={cn(
                    "h-4.5 w-4.5 cursor-pointer rounded text-primary focus:ring-primary border-border bg-transparent transition-colors",
                  )}
                  disabled={isLoading}
                />
                <span
                  className={cn("text-[14px] font-medium text-foreground/70")}
                >
                  Remember me
                </span>
              </label>

              <Link
                href="/forgot-password"
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 text-[14px] font-medium transition-colors text-primary hover:text-primary-hover",
                )}
              >
                Forgot password
                <IconArrowRight size={16} stroke={2.5} />
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[1.25rem] px-5 py-3 text-[15px] font-medium tracking-wide transition-all disabled:cursor-not-allowed disabled:opacity-70",
                "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30 hover:bg-primary-hover",
              )}
            >
              {isLoading ? "Signing in..." : "Sign In"}
              <IconArrowRight size={18} stroke={2.5} />
            </button>
          </form>

          <div
            className={cn("mt-12 border-t border-border/60 pt-8 text-center")}
          >
            <p
              className={cn(
                "text-xs font-normal uppercase tracking-[0.25em] text-foreground/40",
              )}
            >
              New to our platform?
            </p>
            <Link
              href="/register"
              className={cn(
                "mt-5 inline-flex cursor-pointer items-center justify-center rounded-[1.25rem] border px-7 py-2 text-[15px] font-medium transition-all",
                "border-border text-foreground/80 hover:text-foreground hover:border-primary/50 hover:bg-primary/5 shadow-sm",
              )}
            >
              Configure an Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthField({
  label,
  icon,
  trailing,
  inputProps,
}: {
  label: string;
  icon: React.ReactNode;
  trailing?: React.ReactNode;
  inputProps: React.InputHTMLAttributes<HTMLInputElement>;
}) {
  return (
    <label className="block">
      <span
        className={cn(
          "mb-2 block text-sm font-medium tracking-wide text-foreground/85",
        )}
      >
        {label}
      </span>
      <div
        className={cn(
          "group flex items-center rounded-2xl border shadow-sm transition-all focus-within:ring-4",
          "border-border bg-background focus-within:border-primary focus-within:ring-primary/15",
        )}
      >
        <div
          className={cn(
            "pl-4 transition-colors text-foreground/40 group-focus-within:text-primary",
          )}
        >
          {icon}
        </div>
        <input
          {...inputProps}
          className={cn(
            "w-full bg-transparent px-3 py-3.5 text-sm font-medium focus:outline-none",
            "text-foreground placeholder:text-foreground/30",
          )}
        />
        {trailing ? <div className="pr-3">{trailing}</div> : null}
      </div>
    </label>
  );
}
