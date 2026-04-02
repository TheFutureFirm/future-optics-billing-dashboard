"use client";

import { useState, useId } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  IconUser,
  IconPhone,
  IconMail,
  IconHome,
  IconMapPin,
  IconWifi,
  IconPackage,
  IconCurrencyDollar,
  IconEye,
  IconEyeOff,
  IconLoader2,
  IconKey,
} from "@tabler/icons-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface CreateCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const SERVICES = ["PPPoE", "DHCP", "STATIC", "HOTSPOT"] as const;
const PACKAGES = [
  "7Mbps",
  "10MBPS",
  "15MBPS",
  "20MBPS",
  "25Mbps",
  "50mbps",
  "60Mbps",
  "100MBPS",
  "150Mbps",
  "200Mbps",
  "1HR",
  "3hrs",
  "6HRS",
  "12HRS",
  "24HRS",
  "1 week",
  "2 Weeks",
  "1month",
];

export function CreateCustomerModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateCustomerModalProps) {
  const formId = useId();
  const [showSecret, setShowSecret] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Generate a random account number like FT00001
  const generatedAccount = `FT${String(Math.floor(10000 + Math.random() * 90000)).padStart(5, "0")}`;
  const generatedSecret = Math.random().toString(36).slice(2, 10).toUpperCase();
  const generatedEmail = (name: string) =>
    `${name.toLowerCase().replace(/\s+/g, "")}@isp.net`;

  const [form, setForm] = useState({
    fullName: "",
    account: generatedAccount,
    oldUsername: "",
    secret: generatedSecret,
    contact: "",
    email: "",
    houseNumber: "",
    apartment: "",
    location: "Nairobi",
    service: "PPPoE",
    package: "7Mbps",
    installationFee: "",
  });

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      // Auto-generate email from full name
      if (field === "fullName" && !prev.email) {
        updated.email = generatedEmail(value);
      }
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.contact || !form.service || !form.package) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      // TODO: Replace with real API call in Phase 3
      await new Promise((res) => setTimeout(res, 1500));
      toast.success("Customer Created Successfully", {
        description: `${form.fullName} (${form.account}) has been added.`,
      });
      onSuccess?.();
      handleClose();
    } catch {
      toast.error("Failed to create customer. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setForm({
      fullName: "",
      account: `FT${String(Math.floor(10000 + Math.random() * 90000)).padStart(5, "0")}`,
      oldUsername: "",
      secret: Math.random().toString(36).slice(2, 10).toUpperCase(),
      contact: "",
      email: "",
      houseNumber: "",
      apartment: "",
      location: "Nairobi",
      service: "PPPoE",
      package: "7Mbps",
      installationFee: "",
    });
    onClose();
  };

  const inputClass =
    "w-full bg-background/60 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground placeholder:text-foreground/25 transition-all";
  const labelClass =
    "block text-xs font-medium text-foreground/60 mb-1.5 uppercase tracking-wider";
  const fieldGroupClass = "space-y-1.5";

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Create Customer"
      size="md"
    >
      <form id={formId} onSubmit={handleSubmit} className="space-y-5">
        {/* Full Name */}
        <div className={fieldGroupClass}>
          <label className={labelClass}>
            Full Name <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <IconUser
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30"
            />
            <input
              required
              type="text"
              className={cn(inputClass, "pl-9")}
              placeholder="Enter Full Name"
              value={form.fullName}
              onChange={(e) => handleChange("fullName", e.target.value)}
            />
          </div>
        </div>

        {/* Account + Old Username */}
        <div className="grid grid-cols-2 gap-4">
          <div className={fieldGroupClass}>
            <label className={labelClass}>
              Account <span className="text-red-400">*</span>
            </label>
            <input
              required
              type="text"
              className={cn(inputClass, "font-mono")}
              value={form.account}
              onChange={(e) => handleChange("account", e.target.value)}
            />
          </div>
          <div className={fieldGroupClass}>
            <label className={labelClass}>Old Username</label>
            <input
              type="text"
              className={cn(inputClass, "font-mono")}
              placeholder="Enter Old Username"
              value={form.oldUsername}
              onChange={(e) => handleChange("oldUsername", e.target.value)}
            />
          </div>
        </div>

        {/* Secret + Contact */}
        <div className="grid grid-cols-2 gap-4">
          <div className={fieldGroupClass}>
            <label className={labelClass}>
              Secret <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <IconKey
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30"
              />
              <input
                required
                type={showSecret ? "text" : "password"}
                className={cn(inputClass, "pl-9 pr-10 font-mono")}
                value={form.secret}
                onChange={(e) => handleChange("secret", e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowSecret(!showSecret)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/30 hover:text-foreground/60 transition-colors"
              >
                {showSecret ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
          </div>
          <div className={fieldGroupClass}>
            <label className={labelClass}>
              Contact <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <IconPhone
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30"
              />
              <input
                required
                type="tel"
                className={cn(inputClass, "pl-9 font-mono")}
                placeholder="Enter Contact"
                value={form.contact}
                onChange={(e) => handleChange("contact", e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Email */}
        <div className={fieldGroupClass}>
          <label className={labelClass}>Email</label>
          <div className="relative">
            <IconMail
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30"
            />
            <input
              type="email"
              className={cn(inputClass, "pl-9 font-mono")}
              placeholder="auto-generated from name"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
            />
          </div>
        </div>

        {/* House Number + Apartment */}
        <div className="grid grid-cols-2 gap-4">
          <div className={fieldGroupClass}>
            <label className={labelClass}>House Number</label>
            <div className="relative">
              <IconHome
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30"
              />
              <input
                type="text"
                className={cn(inputClass, "pl-9")}
                placeholder="B5"
                value={form.houseNumber}
                onChange={(e) => handleChange("houseNumber", e.target.value)}
              />
            </div>
          </div>
          <div className={fieldGroupClass}>
            <label className={labelClass}>Apartment</label>
            <input
              type="text"
              className={inputClass}
              placeholder="Future Flats"
              value={form.apartment}
              onChange={(e) => handleChange("apartment", e.target.value)}
            />
          </div>
        </div>

        {/* Location */}
        <div className={fieldGroupClass}>
          <label className={labelClass}>Location</label>
          <div className="relative">
            <IconMapPin
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30"
            />
            <input
              type="text"
              className={cn(inputClass, "pl-9")}
              value={form.location}
              onChange={(e) => handleChange("location", e.target.value)}
            />
          </div>
        </div>

        {/* Service */}
        <div className={fieldGroupClass}>
          <label className={labelClass}>
            Service <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <IconWifi
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30"
            />
            <select
              required
              className={cn(inputClass, "pl-9 appearance-none cursor-pointer")}
              value={form.service}
              onChange={(e) => handleChange("service", e.target.value)}
            >
              {SERVICES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Package */}
        <div className={fieldGroupClass}>
          <label className={labelClass}>
            Select Package <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <IconPackage
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30"
            />
            <select
              required
              className={cn(inputClass, "pl-9 appearance-none cursor-pointer")}
              value={form.package}
              onChange={(e) => handleChange("package", e.target.value)}
            >
              {PACKAGES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Installation Fee */}
        <div className={fieldGroupClass}>
          <label className={labelClass}>Installation Fee</label>
          <div className="relative">
            <IconCurrencyDollar
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30"
            />
            <input
              type="number"
              min="0"
              className={cn(inputClass, "pl-9 font-mono")}
              placeholder="Installation Fee"
              value={form.installationFee}
              onChange={(e) => handleChange("installationFee", e.target.value)}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 h-11 bg-primary hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium uppercase tracking-wider shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <IconLoader2 size={18} className="animate-spin" /> Creating...
              </>
            ) : (
              "Submit"
            )}
          </button>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="flex-1 h-11 bg-rose-500/10 hover:bg-rose-500/20 disabled:opacity-60 text-rose-400 rounded-xl text-sm font-medium uppercase tracking-wider transition-all cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
