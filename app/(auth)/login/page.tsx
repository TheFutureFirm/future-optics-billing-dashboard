"use client";

import React, { useState } from "react";
import { IconEye, IconEyeOff } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLogin } from "@/lib/hooks/useApi"; // We'll adapt useLogin to handle both or just use fetch directly

export default function LoginPage() {
  const router = useRouter();
  const loginMutation = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ identifier: "", password: "", remember: false });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.identifier || !formData.password) {
      toast.error("Please enter email/username and password.");
      return;
    }

    setIsLoading(true);
    try {
      // POST to our Next.js proxy/DB auth route
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.identifier,
          password: formData.password,
          remember: formData.remember
        }),
      });
      
      const data = await res.json();
      
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Invalid credentials");
      }

      toast.success("Welcome back!", {
        description: "Login successful. Redirecting to dashboard...",
      });
      
      // Let cookie settle, then push to dashboard
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 1000);
      
    } catch (error: any) {
      toast.error("Login Failed", {
        description: error.message || "Please check your credentials and try again.",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#2A2B3D] w-full rounded-xl p-8 shadow-2xl shadow-black/40 border border-white/5 mx-4 sm:mx-0">
      {/* Logo Area */}
      <div className="flex items-center justify-center gap-2 mb-8">
        <div className="w-8 h-8 rounded shrink-0 bg-[#7367F0] flex items-center justify-center">
          {/* V shaped logo icon */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-white">
            <polyline points="4 9 12 17 20 9"></polyline>
          </svg>
        </div>
        <span className="text-white text-xl font-medium tracking-wide">THE FUTURE OPTICS</span>
      </div>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-medium text-white mb-2 flex items-center text-center justify-center gap-2">
          Welcome to THE FUTURE!
        </h1>
        <p className="text-[#A2A2B0] text-[13px] text-center justify-center">Please sign-in to your account</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email / Username */}
        <div className="space-y-1.5">
          <label className="text-[13px] text-[#D0D2E1] font-medium block">
            Email or Username
          </label>
          <input
            type="text"
            placeholder="thefutureoptics@gmail.com"
            value={formData.identifier}
            onChange={(e) => setFormData({ ...formData, identifier: e.target.value })}
            className="w-full bg-transparent border border-[#434456] text-white rounded-md px-4 py-2 text-sm focus:outline-none focus:border-[#7367F0] focus:ring-1 focus:ring-[#7367F0] transition-colors placeholder:text-[#5B5C70]"
            required
            disabled={isLoading}
          />
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label className="text-[13px] text-[#D0D2E1] font-medium block">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••••••"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full bg-transparent border border-[#434456] text-white rounded-md pl-4 pr-10 py-2 text-sm focus:outline-none focus:border-[#7367F0] focus:ring-1 focus:ring-[#7367F0] transition-colors placeholder:text-[#5B5C70]"
              required
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A2A2B0] hover:text-[#D0D2E1] transition-colors"
              tabIndex={-1}
            >
              {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
            </button>
          </div>
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input
                type="checkbox"
                checked={formData.remember}
                onChange={(e) => setFormData({ ...formData, remember: e.target.checked })}
                className="peer appearance-none w-4 h-4 border border-[#434456] rounded-sm bg-transparent checked:bg-[#7367F0] checked:border-[#7367F0] transition-colors cursor-pointer"
                disabled={isLoading}
              />
              <svg 
                className="absolute w-3 h-3 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="3" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <span className="text-[13px] text-[#A2A2B0] group-hover:text-[#D0D2E1] transition-colors">Remember Me</span>
          </label>

          <a href="#" className="text-[13px] text-[#7367F0] hover:text-[#8D82FF] transition-colors font-medium">
            Forgot Password?
          </a>
        </div>

        {/* Login Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[#7367F0] hover:bg-[#685DD8] active:scale-[0.98] disabled:opacity-70 disabled:active:scale-100 text-white font-medium rounded-md py-2 cursor-pointer text-sm transition-all shadow-[0_4px_14px_0_rgba(115,103,240,0.39)]"
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Signing in...</span>
            </div>
          ) : (
            "Login"
          )}
        </button>
      </form>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes wave {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-15deg); }
          75% { transform: rotate(15deg); }
        }
        .animate-wave {
          display: inline-block;
          animation: wave 2.5s infinite;
        }
      `}} />
    </div>
  );
}

