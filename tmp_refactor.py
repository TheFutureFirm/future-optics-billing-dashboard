import re

def refactor(content):
    # Remove useTheme import
    content = content.replace('import { useTheme } from "next-themes";\n', "")
    content = content.replace('const { resolvedTheme } = useTheme();\n', "")
    content = content.replace('const isDark = resolvedTheme === "dark";\n', "")
    content = content.replace('  const { resolvedTheme } = useTheme();\n  const isDark = resolvedTheme === "dark";\n\n', "")

    # Outer Section wrapper
    content = content.replace(
        '''        className={cn(
          "relative overflow-hidden rounded-4xl border p-5 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-8 lg:p-10",
          isDark
            ? "border-[#7367F0]/35 bg-[#1A1B2D]/92 shadow-[0_30px_90px_rgba(8,10,18,0.58)]"
            : "border-black/10 bg-white/82"
        )}''',
        '''        className={cn(
          "relative overflow-hidden rounded-4xl border p-5 shadow-[0_24px_80px_rgba(15,23,42,0.08)] dark:shadow-[0_30px_90px_rgba(8,10,18,0.58)] backdrop-blur-xl sm:p-8 lg:p-10",
          "border-border bg-card/82 dark:bg-card/92"
        )}'''
    )

    # Radial gradient 
    content = content.replace(
        '''        <div
          className={cn(
            "absolute inset-0",
            isDark
              ? "bg-[radial-gradient(circle_at_top_right,rgba(115,103,240,0.14),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(66,56,157,0.12),transparent_28%)]"
              : "bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.10),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(251,191,36,0.10),transparent_28%)]"
          )}
        />''',
        '''        <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-primary/10 blur-[120px] -z-10 rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-primary/10 blur-[100px] -z-10 rounded-full -translate-x-1/4 translate-y-1/4 pointer-events-none" />'''
    )

    # Text replacements to semantic
    content = content.replace('text-sky-600 dark:text-[#A8A1FF]', 'text-primary')
    content = content.replace('text-slate-950 dark:text-white', 'text-foreground')
    content = content.replace('text-slate-600 dark:text-white/70', 'text-foreground/70')
    content = content.replace('text-slate-900 dark:text-white', 'text-foreground')
    content = content.replace('text-slate-400 dark:text-white/35', 'text-foreground/40')
    content = content.replace('text-slate-500 dark:text-white/55', 'text-foreground/50')
    content = content.replace('text-slate-600 dark:text-white/85', 'text-foreground/80')
    content = content.replace('text-slate-700 dark:text-white/85', 'text-foreground/80')
    content = content.replace('border-black/8 bg-white/85', 'border-border bg-background/85')
    content = content.replace('dark:border-[#7367F0]/25 dark:bg-[#2A2B3D]/80', '')
    
    # Checkbox/Steps indicator 
    content = content.replace('border-sky-500 bg-sky-500 text-white shadow-[0_14px_30px_rgba(14,165,233,0.25)] dark:border-[#8D82FF] dark:bg-[#7367F0] dark:shadow-[0_14px_30px_rgba(115,103,240,0.25)]', 'border-primary bg-primary text-primary-foreground shadow-[0_14px_30px_rgba(var(--color-primary),0.25)]')
    content = content.replace('border-slate-950 bg-slate-950 text-white dark:border-[#8D82FF] dark:bg-[#7367F0] dark:text-white', 'border-primary bg-primary text-primary-foreground')
    content = content.replace('border-slate-200 bg-white text-slate-400 dark:border-[#7367F0]/20 dark:bg-[#2A2B3D]/84 dark:text-white/40', 'border-border bg-background text-foreground/40')
    content = content.replace('bg-sky-500/70 dark:bg-[#7367F0]', 'bg-primary')
    content = content.replace('bg-slate-200 dark:bg-[#7367F0]/20', 'bg-border')

    # Google Button
    content = content.replace('border border-black/10 bg-white text-slate-700 hover:border-sky-400/50 hover:bg-sky-50 hover:text-slate-950 dark:border-[#7367F0]/30 dark:bg-[#2A2B3D]/84 dark:text-white/90 dark:hover:border-[#8D82FF] dark:hover:bg-[#31334A]', 'border border-border bg-background text-foreground/80 hover:border-primary/50 hover:bg-primary/5 hover:text-foreground')

    # Google Prefill Warning Box
    content = content.replace('border-sky-200 bg-sky-50/80 text-sky-900 dark:border-[#7367F0]/25 dark:bg-[#7367F0]/10 dark:text-white/85', 'border-primary/30 bg-primary/10 text-foreground/85')

    # Notes TextArea
    content = content.replace('border-slate-200 bg-white/90 text-slate-900 placeholder:text-slate-400 focus:border-sky-400/60 focus:ring-sky-100 dark:border-[#7367F0]/25 dark:bg-[#2A2B3D]/82 dark:text-white dark:placeholder:text-white/28 dark:focus:border-[#8D82FF] dark:focus:ring-[#7367F0]/12', 'border-border bg-background text-foreground placeholder:text-foreground/30 focus:border-primary focus:ring-primary/15')

    # Package Button
    content = content.replace('border-sky-400/60 bg-sky-50 text-slate-950 shadow-[0_18px_40px_rgba(14,165,233,0.12)] dark:border-[#8D82FF] dark:bg-[#2A2B3D] dark:text-white dark:shadow-[0_18px_40px_rgba(115,103,240,0.18)]', 'border-primary/60 bg-primary/10 text-foreground shadow-[0_18px_40px_var(--color-primary)]')
    content = content.replace('border-slate-200 bg-white/90 text-slate-700 hover:border-sky-300/60 hover:bg-sky-50/60 dark:border-[#7367F0]/22 dark:bg-[#2A2B3D]/78 dark:text-white/80 dark:hover:border-[#8D82FF]/60 dark:hover:bg-[#31334A]', 'border-border bg-card/90 text-foreground/80 hover:border-primary/40 hover:bg-primary/5')

    # Step 5 details wrapper
    content = content.replace('bg-sky-100 text-sky-700 dark:bg-[#7367F0]/14 dark:text-[#A8A1FF]', 'bg-primary/15 text-primary')
    content = content.replace('border-slate-200 bg-white/85 dark:border-[#7367F0]/22 dark:bg-[#2A2B3D]/78', 'border-border bg-background/85')
    
    # Previous Button
    content = content.replace('border-slate-200 text-slate-700 hover:border-sky-400/50 hover:bg-sky-50 hover:text-slate-950 dark:border-[#7367F0]/25 dark:text-white/80 dark:hover:border-[#8D82FF] dark:hover:bg-[#31334A] dark:hover:text-white', 'border-border text-foreground/80 hover:border-primary/50 hover:bg-primary/5 hover:text-foreground')

    # Next / Finish Button
    content = content.replace('bg-slate-950 text-white shadow-[0_18px_40px_rgba(15,23,42,0.18)] hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-[#7367F0] dark:text-white dark:hover:bg-[#8D82FF]', 'bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-70')
    
    # Auth Field component inner replace
    content = content.replace('dark:text-[#A8A1FF]', 'text-primary')
    content = content.replace('text-sky-600', 'text-primary')
    content = content.replace('text-slate-700', 'text-foreground')
    
    content = content.replace(
        '''        className={cn(
          "group flex items-center rounded-3xl border shadow-sm transition-all focus-within:border-sky-400/60 focus-within:ring-4",
          isDark
            ? "border-[#7367F0]/25 bg-[#2A2B3D]/82 focus-within:border-[#8D82FF] focus-within:ring-[#7367F0]/12"
            : "border-slate-200 bg-white/90 focus-within:ring-sky-100"
        )}''',
        '''        className={cn(
          "group flex items-center rounded-3xl border shadow-sm transition-all focus-within:ring-4",
          "border-border bg-background focus-within:border-primary focus-within:ring-primary/15"
        )}'''
    )

    content = content.replace(
        '''        <div className={cn("pl-4 transition-colors group-focus-within:text-sky-600", isDark ? "text-white/40 group-focus-within:text-[#A8A1FF]" : "text-slate-400")}>''',
        '''        <div className={cn("pl-4 transition-colors text-foreground/40 group-focus-within:text-primary")}>'''
    )
    
    content = content.replace(
        '''          className={cn(
            "w-full bg-transparent px-3 py-3.5 text-sm font-medium focus:outline-none",
            isDark ? "text-white placeholder:text-white/28" : "text-slate-900 placeholder:text-slate-400"
          )}''',
        '''          className={cn(
            "w-full bg-transparent px-3 py-3.5 text-sm font-medium focus:outline-none",
            "text-foreground placeholder:text-foreground/30"
          )}'''
    )
    
    # PaymentTab
    content = content.replace(
        '''      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-3 rounded-3xl border px-5 py-4 text-sm font-medium tracking-wide transition-all",
        active
          ? isDark
            ? "border-[#8D82FF] bg-[#2A2B3D] text-white"
            : "border-sky-400/60 bg-sky-50 text-slate-950 shadow-[0_14px_34px_rgba(14,165,233,0.12)]"
          : isDark
            ? "border-[#7367F0]/22 bg-[#2A2B3D]/78 text-white/60 hover:border-[#8D82FF]/60 hover:bg-[#31334A] hover:text-white"
            : "border-slate-200 bg-white/90 text-slate-600 hover:border-sky-400/40 hover:bg-sky-50"
      )}''',
        '''      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-3 rounded-3xl border px-5 py-4 text-sm font-medium tracking-wide transition-all",
        active
            ? "border-primary bg-primary/10 text-foreground"
            : "border-border bg-background text-foreground/60 hover:border-primary/40 hover:bg-primary/5"
      )}'''
    )

    return content

if __name__ == "__main__":
    with open("c:/Users/denni/Documents/future-billing/app/(auth)/register/page.tsx", "r", encoding='utf8') as f:
        content = f.read()

    new_content = refactor(content)

    with open("c:/Users/denni/Documents/future-billing/app/(auth)/register/page.tsx", "w", encoding='utf8') as f:
        f.write(new_content)
