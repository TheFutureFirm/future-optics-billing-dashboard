"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconArrowRight,
  IconCheck,
  IconChevronLeft,
  IconCreditCard,
  IconLock,
  IconMail,
  IconMapPin,
  IconPackage,
  IconPhone,
  IconRocket,
  IconUser,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { cn } from "@/lib/utils";

type Step = 1 | 2 | 3 | 4 | 5;

interface GooglePrefill {
  sub: string;
  email: string;
  name: string;
  username?: string;
  picture?: string;
}

const GOOGLE_PREFILL_KEY = "future-billing-google-prefill";
const PACKAGE_PLANS = [
  {
    id: "free-plan",
    name: "Free Plan",
    price: "KES 0",
    cycle: "Lifetime",
    customers: "5 Customers",
  },
  {
    id: "starter",
    name: "Starter",
    price: "KES 1,500",
    cycle: "Per Month",
    customers: "100 Customers",
  },
  {
    id: "standard",
    name: "Standard",
    price: "KES 3,900",
    cycle: "Per Month",
    customers: "300 Customers",
  },
  {
    id: "gold",
    name: "Gold",
    price: "KES 5,500",
    cycle: "Per Month",
    customers: "500 Customers",
  },
  {
    id: "unlimited",
    name: "UNLIMITED",
    price: "KES 10,000",
    cycle: "Per Month",
    customers: "Unlimited Customers",
  },
  {
    id: "annual-unlimited",
    name: "Annual unlimited",
    price: "KES 0",
    cycle: "Per Year",
    customers: "10000 Customers",
  },
  {
    id: "150",
    name: "150",
    price: "KES 2,250",
    cycle: "Per Month",
    customers: "150 Customers",
  },
  {
    id: "200",
    name: "200",
    price: "KES 3,000",
    cycle: "Per Month",
    customers: "200 Customers",
  },
] as const;

function readGooglePrefill() {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.sessionStorage.getItem(GOOGLE_PREFILL_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as GooglePrefill;
  } catch {
    window.sessionStorage.removeItem(GOOGLE_PREFILL_KEY);
    return null;
  }
}

function detectCardBrand(cardNumber: string) {
  if (/^4/.test(cardNumber)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(cardNumber)) return "Mastercard";
  if (/^3[47]/.test(cardNumber)) return "American Express";
  return "Card";
}

export default function RegistrationPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [googlePrefill, setGooglePrefill] = useState<GooglePrefill | null>(() =>
    readGooglePrefill(),
  );
  const [formData, setFormData] = useState(() => {
    const prefill = readGooglePrefill();

    return {
      username: prefill?.username || prefill?.email?.split("@")[0] || "",
      email: prefill?.email || "",
      password: "",
      confirmPassword: "",
      location: "",
      installationNotes: "",
      package: "standard",
      paymentMethod: "mpesa",
      mpesaPhone: "",
      mpesaReference: "",
      mpesaAccountName: "",
      cardHolderName: "",
      cardNumber: "",
      cardExpiry: "",
      cardCvc: "",
      billingEmail: prefill?.email || "",
    };
  });

  const steps = [
    { id: 1 as Step, label: "Account", icon: <IconUser size={17} /> },
    { id: 2 as Step, label: "Install", icon: <IconMapPin size={17} /> },
    { id: 3 as Step, label: "Plan", icon: <IconPackage size={17} /> },
    { id: 4 as Step, label: "Payment", icon: <IconCreditCard size={17} /> },
    { id: 5 as Step, label: "Launch", icon: <IconRocket size={17} /> },
  ];
  const selectedPlan =
    PACKAGE_PLANS.find((plan) => plan.id === formData.package) ||
    PACKAGE_PLANS[2];

  const updateField = (field: keyof typeof formData, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));
  };

  const validateStep = (currentStep: Step) => {
    if (currentStep === 1) {
      if (!formData.username.trim() || !formData.email.trim()) {
        toast.error("Username and email are required.");
        return false;
      }

      if (!googlePrefill) {
        if (formData.password.length < 8) {
          toast.error("Password must be at least 8 characters.");
          return false;
        }

        if (formData.password !== formData.confirmPassword) {
          toast.error("Passwords do not match.");
          return false;
        }
      }
    }

    if (currentStep === 2 && !formData.location.trim()) {
      toast.error("Installation address is required.");
      return false;
    }

    if (currentStep === 4) {
      if (formData.paymentMethod === "mpesa") {
        if (!formData.mpesaPhone.trim() || !formData.mpesaReference.trim()) {
          toast.error("Add an M-Pesa phone number and payment reference.");
          return false;
        }
      }

      if (formData.paymentMethod === "card") {
        const digitsOnly = formData.cardNumber.replace(/\D/g, "");
        if (
          !formData.cardHolderName.trim() ||
          digitsOnly.length < 12 ||
          !formData.cardExpiry.trim() ||
          formData.cardCvc.trim().length < 3
        ) {
          toast.error("Complete the card gateway setup details.");
          return false;
        }
      }
    }

    return true;
  };

  const nextStep = () => {
    if (!validateStep(step)) {
      return;
    }

    setStep((current) => Math.min(current + 1, 5) as Step);
  };

  const prevStep = () => setStep((current) => Math.max(current - 1, 1) as Step);

  const handleSubmit = async () => {
    if (!validateStep(step)) {
      return;
    }

    setIsLoading(true);

    try {
      const sanitizedCardNumber = formData.cardNumber.replace(/\D/g, "");
      const paymentSetup =
        formData.paymentMethod === "mpesa"
          ? {
              provider: "mpesa",
              phone: formData.mpesaPhone.trim(),
              reference: formData.mpesaReference.trim(),
              accountName: formData.mpesaAccountName.trim(),
            }
          : {
              provider: "card",
              holderName: formData.cardHolderName.trim(),
              last4: sanitizedCardNumber.slice(-4),
              brand: detectCardBrand(sanitizedCardNumber),
              expiry: formData.cardExpiry.trim(),
              billingEmail:
                formData.billingEmail.trim() || formData.email.trim(),
            };

      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          fullName: googlePrefill?.name || formData.username,
          googleSubject: googlePrefill?.sub,
          avatarUrl: googlePrefill?.picture,
          paymentSetup,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to complete registration");
      }

      window.sessionStorage.removeItem(GOOGLE_PREFILL_KEY);
      toast.success("Account created", {
        description: "Your workspace is ready. Redirecting to the dashboard...",
      });

      router.push(result.redirectTo || "/dashboard");
      router.refresh();
    } catch (error) {
      toast.error("Registration failed", {
        description:
          error instanceof Error
            ? error.message
            : "Unable to complete registration",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto my-12 lg:my-0 w-full overflow-hidden rounded-[2.5rem] border border-border bg-card/82 dark:bg-card/92 shadow-[0_24px_80px_rgba(15,23,42,0.08)] dark:shadow-[0_28px_90px_rgba(8,10,18,0.58)] backdrop-blur-xl">
      <div className="grid lg:grid-cols-[42%_58%]">
        {/* ── Left Panel: Visual / Brand ─────────────────────────────── */}
        <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-primary/5 p-12 lg:p-14 border-r border-border/50">
          <div className="absolute top-0 left-0 w-96 h-96 bg-primary/15 blur-[100px] rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/10 blur-[100px] rounded-full translate-x-1/2 translate-y-1/2 pointer-events-none" />

          <div className="relative z-10 mt-8">
            <h1 className="text-4xl font-medium tracking-wide text-foreground">
              Launch Your Network
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-foreground/70 max-w-sm">
              Join ISPs across Kenya utilizing Future Billing to automate
              payments, scale efficiently, and delight customers.
            </p>
          </div>

          <div className="relative z-10 mb-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 rounded-3xl border border-border/60 bg-background/40 p-5 backdrop-blur-md">
                <IconPhone className="text-primary mb-3" size={24} stroke={2} />
                <h4 className="font-medium text-foreground text-sm">
                  M-Pesa Automation
                </h4>
                <p className="text-xs text-foreground/60 leading-relaxed">
                  Instant STK push for Hotspot &amp; PPPoE billing.
                </p>
              </div>
              <div className="space-y-2 rounded-3xl border border-border/60 bg-background/40 p-5 backdrop-blur-md">
                <IconRocket
                  className="text-primary mb-3"
                  size={24}
                  stroke={2}
                />
                <h4 className="font-medium text-foreground text-sm">
                  Rapid Scale
                </h4>
                <p className="text-xs text-foreground/60 leading-relaxed">
                  Built for high-volume AAA deployments.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right Panel: Multi-step Form ───────────────────────────── */}
        <div className="flex flex-col justify-center py-8 px-4 sm:p-12 lg:p-14 relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none lg:hidden" />

          <div className="relative z-10">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.3em] text-primary">
                  Create Account
                </p>
                <h2 className="mt-3 text-3xl font-medium tracking-wide text-foreground">
                  Start your onboarding
                </h2>
              </div>
              <div className="rounded-2xl hidden md:block border border-border bg-background/85 px-4 py-2 text-xs font-mormal text-foreground/70 shadow-sm backdrop-blur-sm shrink-0">
                Step <span className="font-medium text-foreground">{step}</span>{" "}
                of 5
              </div>
            </div>

            {/* Step Indicators */}
            <div className="grid grid-cols-5 gap-2 mb-10">
              {steps.map((item, index) => {
                const isActive = step === item.id;
                const isComplete = step > item.id;

                return (
                  <div key={item.id} className="flex items-center gap-2">
                    <div className="flex flex-1 items-center gap-2">
                      <div
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border text-sm font-medium transition-all shadow-sm",
                          isComplete &&
                            "border-primary bg-primary text-primary-foreground",
                          isActive &&
                            !isComplete &&
                            "border-primary bg-primary text-primary-foreground",
                          !isActive &&
                            !isComplete &&
                            "border-border bg-background text-foreground/40",
                        )}
                      >
                        {isComplete ? (
                          <IconCheck size={17} stroke={3} />
                        ) : (
                          item.icon
                        )}
                      </div>
                      <div className="hidden min-w-0 xl:block">
                        <p
                          className={cn(
                            "text-[11px] font-medium uppercase tracking-wide truncate",
                            isActive || isComplete
                              ? "text-foreground"
                              : "text-foreground/40",
                          )}
                        >
                          {item.label}
                        </p>
                      </div>
                    </div>
                    {index < steps.length - 1 ? (
                      <div
                        className={cn(
                          "hidden h-px flex-1 xl:block",
                          step > item.id ? "bg-primary" : "bg-border/60",
                        )}
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Form */}
            <form
              className="space-y-6"
              onSubmit={(event) => {
                event.preventDefault();
                if (step === 5) {
                  void handleSubmit();
                  return;
                }
                nextStep();
              }}
            >
              {/* Step 1 – Account */}
              {step === 1 ? (
                <div className="space-y-5">
                  <GoogleAuthButton
                    mode="register"
                    disabled={isLoading}
                    label={
                      googlePrefill
                        ? "Google Connected"
                        : "Continue with Google"
                    }
                    className={cn(
                      "flex w-full items-center justify-center gap-3 rounded-2xl border px-4 py-3 text-[15px] font-medium shadow-sm transition-all",
                      "border-border bg-background hover:border-primary/50 hover:bg-primary/5 text-foreground/80 hover:text-foreground",
                    )}
                    onSuccess={(result) => {
                      if (result.redirectTo === "/dashboard") {
                        toast.success("Welcome back", {
                          description:
                            "This Google account already has an active workspace.",
                        });
                        router.push("/dashboard");
                        router.refresh();
                        return;
                      }

                      const profile = result.profile;
                      if (!profile) {
                        return;
                      }

                      window.sessionStorage.setItem(
                        GOOGLE_PREFILL_KEY,
                        JSON.stringify(profile),
                      );
                      setGooglePrefill(profile);
                      setFormData((current) => ({
                        ...current,
                        username:
                          current.username ||
                          profile.username ||
                          profile.email.split("@")[0],
                        email: profile.email || current.email,
                      }));

                      toast.success("Google connected", {
                        description:
                          "Finish the remaining onboarding steps to activate the account.",
                      });
                    }}
                    onError={(message) => {
                      toast.error("Google authentication failed", {
                        description: message,
                      });
                    }}
                  />

                  {googlePrefill ? (
                    <div className="rounded-3xl border border-primary/25 bg-primary/10 p-4 text-sm leading-6 text-foreground/85">
                      Signing up as{" "}
                      <span className="font-medium">{googlePrefill.email}</span>
                      . Google verified your identity — finish onboarding to
                      activate the workspace.
                    </div>
                  ) : null}

                  <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-border/80" />
                    <span className="text-[11px] font-medium uppercase tracking-wide text-foreground/40">
                      or
                    </span>
                    <div className="h-px flex-1 bg-border/80" />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <AuthField
                      label="Username"
                      icon={<IconUser size={18} stroke={1.8} />}
                      inputProps={{
                        type: "text",
                        placeholder: "future-team",
                        value: formData.username,
                        onChange: (event) =>
                          updateField("username", event.target.value),
                      }}
                    />
                    <AuthField
                      label="Email"
                      icon={<IconMail size={18} stroke={1.8} />}
                      inputProps={{
                        type: "email",
                        placeholder: "team@futurebilling.app",
                        value: formData.email,
                        onChange: (event) =>
                          updateField("email", event.target.value),
                      }}
                    />
                  </div>

                  {!googlePrefill ? (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <AuthField
                        label="Password"
                        icon={<IconLock size={18} stroke={1.8} />}
                        inputProps={{
                          type: "password",
                          placeholder: "Minimum 8 characters",
                          value: formData.password,
                          onChange: (event) =>
                            updateField("password", event.target.value),
                        }}
                      />
                      <AuthField
                        label="Confirm Password"
                        icon={<IconLock size={18} stroke={1.8} />}
                        inputProps={{
                          type: "password",
                          placeholder: "Repeat your password",
                          value: formData.confirmPassword,
                          onChange: (event) =>
                            updateField("confirmPassword", event.target.value),
                        }}
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* Step 2 – Installation */}
              {step === 2 ? (
                <div className="space-y-5">
                  <AuthField
                    label="Installation Address"
                    icon={<IconMapPin size={18} stroke={1.8} />}
                    inputProps={{
                      type: "text",
                      placeholder: "Nairobi, Westlands, Waiyaki Way...",
                      value: formData.location,
                      onChange: (event) =>
                        updateField("location", event.target.value),
                    }}
                  />

                  <label className="block">
                    <span className="mb-2 block text-sm font-medium tracking-wide text-foreground/80">
                      Special Instructions
                    </span>
                    <textarea
                      value={formData.installationNotes}
                      onChange={(event) =>
                        updateField("installationNotes", event.target.value)
                      }
                      placeholder="Anything your installation team should know before arriving?"
                      className={cn(
                        "min-h-36 w-full rounded-3xl border px-4 py-4 text-sm font-medium shadow-sm outline-none transition-all focus:ring-4",
                        "border-border bg-background text-foreground placeholder:text-foreground/40",
                        "focus:border-primary focus:ring-primary/15",
                      )}
                    />
                  </label>
                </div>
              ) : null}

              {/* Step 3 – Plan */}
              {step === 3 ? (
                <div className="space-y-8">
                  <div className="grid gap-4 md:grid-cols-2">
                    {PACKAGE_PLANS.map((pkg) => {
                      const active = formData.package === pkg.id;

                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => updateField("package", pkg.id)}
                          className={cn(
                            "cursor-pointer rounded-[28px] border p-5 text-left transition-all",
                            active
                              ? "border-primary/60 bg-primary/10 text-foreground shadow-[0_18px_40px_var(--color-primary)]"
                              : "border-border bg-card/90 text-foreground/80 hover:border-primary/40 hover:bg-primary/5",
                          )}
                        >
                          <p className="text-sm font-medium uppercase tracking-wide text-primary">
                            {pkg.name}
                          </p>
                          <p className="mt-4 text-3xl font-medium tracking-wide">
                            {pkg.price}
                            <span className="ml-1 text-sm font-medium text-foreground/50">
                              /{pkg.cycle}
                            </span>
                          </p>
                          <div className="mt-4 space-y-2 text-sm leading-6 text-foreground/70">
                            <p>Both PPPoE &amp; Hotspot</p>
                            <p>{pkg.customers}</p>
                            <p>Hotspot Mpesa StK Push</p>
                            <p>PPPoE Mpesa StK Push</p>
                            <p>Multiple Payments Gateways</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Step 4 – Payment */}
              {step === 4 ? (
                <div className="space-y-8">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-foreground/40">
                      Payment Method
                    </p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <PaymentTab
                        active={formData.paymentMethod === "mpesa"}
                        onClick={() => updateField("paymentMethod", "mpesa")}
                        icon={<IconPhone size={18} stroke={1.8} />}
                        label="M-Pesa Gateway"
                      />
                      <PaymentTab
                        active={formData.paymentMethod === "card"}
                        onClick={() => updateField("paymentMethod", "card")}
                        icon={<IconCreditCard size={18} stroke={1.8} />}
                        label="Card Gateway"
                      />
                    </div>
                  </div>

                  {formData.paymentMethod === "mpesa" ? (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <AuthField
                        label="M-Pesa Phone"
                        icon={<IconPhone size={18} stroke={1.8} />}
                        inputProps={{
                          type: "tel",
                          placeholder: "+254 7xx xxx xxx",
                          value: formData.mpesaPhone,
                          onChange: (event) =>
                            updateField("mpesaPhone", event.target.value),
                        }}
                      />
                      <AuthField
                        label="Payment Reference"
                        icon={<IconCreditCard size={18} stroke={1.8} />}
                        inputProps={{
                          type: "text",
                          placeholder: "Customer account reference",
                          value: formData.mpesaReference,
                          onChange: (event) =>
                            updateField("mpesaReference", event.target.value),
                        }}
                      />
                      <div className="sm:col-span-2">
                        <AuthField
                          label="Account Name"
                          icon={<IconUser size={18} stroke={1.8} />}
                          inputProps={{
                            type: "text",
                            placeholder: "Name for M-Pesa confirmations",
                            value: formData.mpesaAccountName,
                            onChange: (event) =>
                              updateField(
                                "mpesaAccountName",
                                event.target.value,
                              ),
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <AuthField
                        label="Card Holder Name"
                        icon={<IconUser size={18} stroke={1.8} />}
                        inputProps={{
                          type: "text",
                          placeholder: "Full name on the card",
                          value: formData.cardHolderName,
                          onChange: (event) =>
                            updateField("cardHolderName", event.target.value),
                        }}
                      />
                      <AuthField
                        label="Billing Email"
                        icon={<IconMail size={18} stroke={1.8} />}
                        inputProps={{
                          type: "email",
                          placeholder: "billing@futurebilling.app",
                          value: formData.billingEmail,
                          onChange: (event) =>
                            updateField("billingEmail", event.target.value),
                        }}
                      />
                      <div className="sm:col-span-2">
                        <AuthField
                          label="Card Number"
                          icon={<IconCreditCard size={18} stroke={1.8} />}
                          inputProps={{
                            type: "text",
                            placeholder: "4242 4242 4242 4242",
                            value: formData.cardNumber,
                            onChange: (event) =>
                              updateField("cardNumber", event.target.value),
                          }}
                        />
                      </div>
                      <AuthField
                        label="Expiry"
                        icon={<IconCreditCard size={18} stroke={1.8} />}
                        inputProps={{
                          type: "text",
                          placeholder: "MM/YY",
                          value: formData.cardExpiry,
                          onChange: (event) =>
                            updateField("cardExpiry", event.target.value),
                        }}
                      />
                      <AuthField
                        label="CVC"
                        icon={<IconLock size={18} stroke={1.8} />}
                        inputProps={{
                          type: "password",
                          placeholder: "123",
                          value: formData.cardCvc,
                          onChange: (event) =>
                            updateField("cardCvc", event.target.value),
                        }}
                      />
                    </div>
                  )}
                </div>
              ) : null}

              {/* Step 5 – Review & Launch */}
              {step === 5 ? (
                <div className="space-y-6">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary/15 text-primary">
                    <IconCheck size={38} stroke={3} />
                  </div>
                  <div className="text-center">
                    <h3 className="text-2xl font-medium tracking-wide text-foreground">
                      Everything looks ready
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-foreground/70">
                      Review your setup details below, then complete onboarding
                      to activate your account.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      { label: "Username", value: formData.username },
                      { label: "Email", value: formData.email },
                      { label: "Installation", value: formData.location },
                      {
                        label: "Plan",
                        value: `${selectedPlan.name} · ${selectedPlan.price} / ${selectedPlan.cycle}`,
                      },
                      {
                        label: "Payment",
                        value:
                          formData.paymentMethod === "mpesa"
                            ? "M-Pesa"
                            : "Card",
                      },
                      {
                        label: "Auth",
                        value: googlePrefill
                          ? "Google + onboarding"
                          : "Email + password",
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-3xl border border-border bg-card/85 p-4"
                      >
                        <p className="text-xs font-medium uppercase tracking-wide text-foreground/40">
                          {item.label}
                        </p>
                        <p className="mt-2 text-sm font-medium text-foreground">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-3xl border border-border bg-card/85 p-5">
                    <p className="text-xs font-medium uppercase tracking-wide text-foreground/40">
                      Payment Gateway Details
                    </p>
                    {formData.paymentMethod === "mpesa" ? (
                      <div className="mt-3 space-y-2 text-sm font-medium text-foreground">
                        <p>Phone: {formData.mpesaPhone || "-"}</p>
                        <p>Reference: {formData.mpesaReference || "-"}</p>
                        <p>Account Name: {formData.mpesaAccountName || "-"}</p>
                      </div>
                    ) : (
                      <div className="mt-3 space-y-2 text-sm font-medium text-foreground">
                        <p>Card Holder: {formData.cardHolderName || "-"}</p>
                        <p>Billing Email: {formData.billingEmail || "-"}</p>
                        <p>
                          Card:{" "}
                          {detectCardBrand(
                            formData.cardNumber.replace(/\D/g, ""),
                          )}{" "}
                          ending{" "}
                          {formData.cardNumber.replace(/\D/g, "").slice(-4) ||
                            "----"}
                        </p>
                        <p>Expiry: {formData.cardExpiry || "-"}</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : null}

              {/* Navigation Buttons */}
              <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={prevStep}
                    className={cn(
                      "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border px-5 py-3 text-[15px] font-medium transition-all",
                      "border-border bg-background hover:border-primary/50 hover:bg-primary/5 text-foreground/80 hover:text-foreground",
                    )}
                  >
                    <IconChevronLeft size={18} />
                    Previous
                  </button>
                ) : (
                  <div />
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className={cn(
                    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-3 text-[15px] font-medium tracking-wide transition-all",
                    "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70",
                  )}
                >
                  {isLoading
                    ? "Saving..."
                    : step === 5
                      ? "Complete Setup"
                      : "Continue"}
                  <IconArrowRight size={18} />
                </button>
              </div>
            </form>

            <div className="mt-8 border-t border-border pt-6 text-center">
              <p className="text-xs font-medium uppercase tracking-wide text-foreground/40">
                Already have an account?
              </p>
              <Link
                href="/login"
                className={cn(
                  "mt-4 inline-flex cursor-pointer items-center justify-center rounded-2xl border px-6 py-2 text-[15px] font-medium transition-all",
                  "border-border text-foreground/80 hover:text-foreground hover:border-primary/50 hover:bg-primary/5 shadow-sm",
                )}
              >
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthField({
  label,
  icon,
  inputProps,
}: {
  label: string;
  icon: React.ReactNode;
  inputProps: React.InputHTMLAttributes<HTMLInputElement>;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium tracking-wide text-foreground/85">
        {label}
      </span>
      <div
        className={cn(
          "group flex items-center rounded-3xl border shadow-sm transition-all focus-within:ring-4",
          "border-border bg-background focus-within:border-primary focus-within:ring-primary/15",
        )}
      >
        <div className="pl-4 transition-colors text-foreground/40 group-focus-within:text-primary">
          {icon}
        </div>
        <input
          {...inputProps}
          className={cn(
            "w-full bg-transparent px-3 py-3.5 text-sm font-medium focus:outline-none",
            "text-foreground placeholder:text-foreground/30",
          )}
        />
      </div>
    </label>
  );
}

function PaymentTab({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-3 rounded-3xl border px-5 py-4 text-[15px] font-medium tracking-wide transition-all",
        active
          ? "border-primary bg-primary/10 text-foreground"
          : "border-border bg-background text-foreground/60 hover:border-primary/40 hover:bg-primary/5",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
