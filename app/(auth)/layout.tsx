import { AuthThemeToggle } from "@/components/auth/AuthThemeToggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background font-sans text-foreground">
      <div className="absolute inset-0 opacity-50 dark:opacity-[0.18] bg-[linear-gradient(rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.04)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-size-[44px_44px]" />
      <div className="absolute left-[8%] top-[10%] h-44 w-44 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute bottom-[8%] right-[10%] h-52 w-52 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative z-10 flex min-h-screen flex-col">
        <div className="flex justify-end px-4 pb-0 pt-4 sm:px-6">
          <AuthThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center px-4 py-6 sm:px-6 sm:py-10">
          <div className="relative z-10 w-full max-w-7xl">{children}</div>
        </div>
      </div>
    </div>
  );
}
