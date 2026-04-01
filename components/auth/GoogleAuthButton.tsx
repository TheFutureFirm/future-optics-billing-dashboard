"use client";

import { useEffect, useState } from "react";
import { IconBrandGoogle } from "@tabler/icons-react";

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: {
          initCodeClient: (config: {
            client_id: string;
            scope: string;
            ux_mode: "popup";
            callback: (response: { code?: string; error?: string; error_description?: string }) => void;
          }) => { requestCode: () => void };
        };
      };
    };
  }
}

interface GoogleAuthResult {
  success: boolean;
  message?: string;
  redirectTo?: string;
  profile?: {
    sub: string;
    email: string;
    name: string;
    username?: string;
    picture?: string;
  };
  requiresOnboarding?: boolean;
}

interface GoogleAuthButtonProps {
  mode: "login" | "register";
  disabled?: boolean;
  className?: string;
  label?: string;
  onSuccess?: (result: GoogleAuthResult) => void;
  onError?: (message: string, result?: GoogleAuthResult) => void;
}

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export function GoogleAuthButton({
  mode,
  disabled,
  className,
  label,
  onSuccess,
  onError,
}: GoogleAuthButtonProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isScriptReady, setIsScriptReady] = useState(false);

  useEffect(() => {
    if (window.google?.accounts?.oauth2) {
      setIsScriptReady(true);
      return;
    }

    const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existingScript) {
      existingScript.addEventListener("load", () => setIsScriptReady(true), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => setIsScriptReady(true);
    document.head.appendChild(script);
  }, []);

  const handleClick = () => {
    if (!GOOGLE_CLIENT_ID) {
      onError?.("Google OAuth is not configured for this environment");
      return;
    }

    if (!isScriptReady) {
      onError?.("Google sign-in is still loading. Please try again.");
      return;
    }

    const googleOauth = window.google?.accounts?.oauth2;
    if (!googleOauth) {
      onError?.("Google sign-in is still loading. Please try again.");
      return;
    }

    const client = googleOauth.initCodeClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "openid email profile",
      ux_mode: "popup",
      callback: async (response) => {
        if (!response.code) {
          onError?.(response.error_description || response.error || "Google sign-in was cancelled");
          return;
        }

        setIsSubmitting(true);

        try {
          const apiResponse = await fetch("/api/v1/auth/google", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              code: response.code,
              mode,
            }),
          });

          const result = (await apiResponse.json()) as GoogleAuthResult;

          if (!apiResponse.ok || !result.success) {
            onError?.(result.message || "Google authentication failed", result);
            return;
          }

          onSuccess?.(result);
        } catch (error) {
          onError?.(error instanceof Error ? error.message : "Google authentication failed");
        } finally {
          setIsSubmitting(false);
        }
      },
    });

    try {
      client.requestCode();
    } catch (err) {
      console.error("Failed to open Google login popup:", err);
      onError?.("Failed to open login popup. Please disable your popup blocker or use http://localhost:3000 instead of a network IP.");
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || isSubmitting}
      className={`cursor-pointer disabled:cursor-not-allowed ${className || ""}`}
    >
      <IconBrandGoogle size={20} />
      {isSubmitting ? "Connecting..." : label || "Continue with Google"}
    </button>
  );
}
