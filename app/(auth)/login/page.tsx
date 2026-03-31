"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IconArrowRight, IconEye, IconEyeOff, IconLock, IconUser } from "@tabler/icons-react";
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
      typeof window === "undefined" ? "" : window.localStorage.getItem(REMEMBERED_IDENTIFIER_KEY) || "";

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
        window.localStorage.setItem(REMEMBERED_IDENTIFIER_KEY, formData.identifier);
      } else {
        window.localStorage.removeItem(REMEMBERED_IDENTIFIER_KEY);
      }

      toast.success("Welcome back", {
        description: "Authentication successful. Opening your dashboard...",
      });

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error("Authentication failed", {
        description: error instanceof Error ? error.message : "Please verify your login details.",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <section
        className={cn(
          "relative overflow-hidden rounded-4xl border p-6 shadow-xl backdrop-blur-xl sm:p-8 lg:p-10",
          "border-border bg-card/82 dark:bg-card/92",
          "dark:shadow-[0_28px_90px_rgba(8,10,18,0.58)] shadow-[0_24px_80px_rgba(15,23,42,0.08)]"
        )}
      >
        {/* Subtle radial gradients mapping to primary color */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/15 blur-[100px] -z-10 rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 blur-[100px] -z-10 rounded-full -translate-x-1/2 translate-y-1/2 pointer-events-none" />

        <div className="relative z-10">
          <div className="mb-8">
            <p className={cn("text-xs font-medium uppercase tracking-[0.32em] text-primary")}>
              Sign In
            </p>
            <h2 className={cn("mt-3 text-3xl font-medium tracking-light text-foreground")}>
              Welcome back
            </h2>
            <p className={cn("mt-3 text-sm leading-6 text-foreground/70")}>
              Use your email, username, or Google account to continue into Future Billing.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <GoogleAuthButton
              mode="login"
              disabled={isLoading}
              className={cn(
                "flex w-full items-center justify-center gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium shadow-sm transition-all",
                "border-border bg-background hover:border-primary/50 hover:bg-primary/5 text-foreground/80 hover:text-foreground",
              )}
              label="Continue with Google"
              onSuccess={(result) => {
                toast.success("Welcome back", {
                  description: "Google authentication successful.",
                });
                router.push(result.redirectTo || "/dashboard");
                router.refresh(); // Refresh layout to grab active workspace state
              }}
              onError={(message, result) => {
                if (result?.requiresOnboarding && result.profile) {
                  window.sessionStorage.setItem(GOOGLE_PREFILL_KEY, JSON.stringify(result.profile));
                  toast.info("Finish sign up to continue", {
                    description: "This Google account still needs onboarding before it can sign in.",
                  });
                  router.push("/register");
                  return;
                }

                toast.error("Google authentication failed", {
                  description: message,
                });
              }}
            />

            <div className="flex items-center gap-4">
              <div className={cn("h-px flex-1 bg-border")} />
              <span className={cn("text-[11px] font-medium uppercase tracking-[0.28em] text-foreground/40")}>
                or
              </span>
              <div className={cn("h-px flex-1 bg-border")} />
            </div>

            <AuthField
              label="Email or Username"
              icon={<IconUser size={18} stroke={1.8} />}
              inputProps={{
                type: "text",
                placeholder: "thefutureoptics@gmail.com",
                value: formData.identifier,
                onChange: (event) => setFormData({ ...formData, identifier: event.target.value }),
                required: true,
                disabled: isLoading,
                autoComplete: "username",
              }}
            />

            <AuthField
              label="Password"
              icon={<IconLock size={18} stroke={1.8} />}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className={cn(
                    "cursor-pointer rounded-full p-2 transition-colors text-foreground/40 hover:text-foreground/80"
                  )}
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <IconEyeOff size={18} stroke={1.8} /> : <IconEye size={18} stroke={1.8} />}
                </button>
              }
              inputProps={{
                type: showPassword ? "text" : "password",
                placeholder: "Enter your password",
                value: formData.password,
                onChange: (event) => setFormData({ ...formData, password: event.target.value }),
                required: true,
                disabled: isLoading,
                autoComplete: "current-password",
              }}
            />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <label className="inline-flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.remember}
                  onChange={(event) => setFormData({ ...formData, remember: event.target.checked })}
                  className={cn(
                    "h-4 w-4 cursor-pointer rounded text-primary focus:ring-primary border-border bg-transparent"
                  )}
                  disabled={isLoading}
                />
                <span className={cn("text-sm font-medium text-foreground/70")}>
                  Remember me on this device
                </span>
              </label>

              <Link
                href="/forgot-password"
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2 text-sm font-medium transition-colors text-primary hover:text-primary-hover"
                )}
              >
                Forgot password
                <IconArrowRight size={16} />
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-medium tracking-wide transition-all disabled:cursor-not-allowed disabled:opacity-70",
                "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:-translate-y-0.5 hover:bg-primary-hover"
              )}
            >
              {isLoading ? "Signing in..." : "Sign In"}
              <IconArrowRight size={18} />
            </button>
          </form>

          <div className={cn("mt-8 border-t border-border pt-6 text-center")}>
            <p className={cn("text-xs font-medium uppercase tracking-[0.28em] text-foreground/40")}>
              New to our platform?
            </p>
            <Link
              href="/register"
              className={cn(
                "mt-4 inline-flex cursor-pointer items-center justify-center rounded-2xl border px-6 py-3 text-sm font-medium transition-all",
                "border-border text-foreground/80 hover:text-foreground hover:border-primary/50 hover:bg-primary/5"
              )}
            >
              Create an Account
            </Link>
          </div>
        </div>
      </section>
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
      <span className={cn("mb-2 block text-sm font-medium tracking-light text-foreground/85")}>
        {label}
      </span>
      <div
        className={cn(
          "group flex items-center rounded-2xl border shadow-sm transition-all focus-within:ring-4",
          "border-border bg-background focus-within:border-primary focus-within:ring-primary/15"
        )}
      >
        <div
          className={cn(
            "pl-4 transition-colors text-foreground/40 group-focus-within:text-primary"
          )}
        >
          {icon}
        </div>
        <input
          {...inputProps}
          className={cn(
            "w-full bg-transparent px-3 py-3.5 text-sm font-medium focus:outline-none",
            "text-foreground placeholder:text-foreground/30"
          )}
        />
        {trailing ? <div className="pr-3">{trailing}</div> : null}
      </div>
    </label>
  );
}
