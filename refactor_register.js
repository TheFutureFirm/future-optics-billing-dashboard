const fs = require('fs');

const path = 'c:/Users/denni/Documents/future-billing/app/(auth)/register/page.tsx';
let content = fs.readFileSync(path, 'utf8');

const newReturn = `  return (
    <div className="mx-auto w-full overflow-hidden rounded-[2.5rem] border border-border bg-card/82 dark:bg-card/92 shadow-[0_24px_80px_rgba(15,23,42,0.08)] dark:shadow-[0_28px_90px_rgba(8,10,18,0.58)] backdrop-blur-xl">
      <div className="grid lg:grid-cols-[45%_55%]">
        {/* Left Panel: Visual/Brand */}
        <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-primary/5 p-12 lg:p-16 border-r border-border/50">
          <div className="absolute top-0 left-0 w-96 h-96 bg-primary/15 blur-[100px] rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/10 blur-[100px] rounded-full translate-x-1/2 translate-y-1/2 pointer-events-none" />
          
          <div className="relative z-10 mt-8">
            <h1 className="text-4xl font-semibold tracking-tight text-foreground">Launch Your Network</h1>
            <p className="mt-5 text-[15px] leading-relaxed text-foreground/70 max-w-sm">
              Join hundreds of ISPs utilizing Future Billing to automate payments, scale efficiently, and delight customers.
            </p>
          </div>
          
          <div className="relative z-10 mb-8">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 rounded-3xl border border-border/60 bg-background/40 p-5 backdrop-blur-md">
                <IconPhone className="text-primary mb-3" size={24} stroke={2} />
                <h4 className="font-semibold text-foreground text-sm">M-Pesa Automation</h4>
                <p className="text-xs text-foreground/60 leading-relaxed">Instant StK push for Hotspot & PPPoE billing.</p>
              </div>
              <div className="space-y-2 rounded-3xl border border-border/60 bg-background/40 p-5 backdrop-blur-md">
                <IconRocket className="text-primary mb-3" size={24} stroke={2} />
                <h4 className="font-semibold text-foreground text-sm">Rapid Scale</h4>
                <p className="text-xs text-foreground/60 leading-relaxed">Built for high-volume AAA deployments.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Form */}
        <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16 relative">
          <div className="absolute top-6 right-8 w-64 h-64 bg-primary/10 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none lg:hidden" />
          
          <div className="relative z-10">
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.3em] text-primary">Create Account</p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
                    Start your onboarding
                  </h2>
                </div>
                <div className="rounded-2xl border border-border bg-background/85 px-4 py-2 text-sm font-medium text-foreground/70 shadow-sm backdrop-blur-sm">
                  Step <span className="font-medium text-foreground">{step}</span> of 5
                </div>
              </div>

              <div className="grid grid-cols-5 gap-3 mt-4">
                {steps.map((item, index) => {
                  const isActive = step === item.id;
                  const isComplete = step > item.id;

                  return (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="flex flex-1 items-center gap-3">
                        <div
                          className={cn(
                            "flex h-11 w-11 items-center justify-center rounded-2xl border text-sm font-semibold transition-all shadow-sm",
                            isComplete && "border-primary bg-primary text-primary-foreground shadow-[0_14px_30px_rgba(var(--color-primary),0.25)]",
                            isActive && !isComplete && "border-primary bg-primary text-primary-foreground",
                            !isActive && !isComplete && "border-border bg-background text-foreground/40 hover:border-primary/30"
                          )}
                        >
                          {isComplete ? <IconCheck size={18} stroke={3} /> : <div className="[&>svg]:stroke-[2.5px] [&>svg]:w-[1.2rem]">{item.icon}</div>}
                        </div>
                        <div className="hidden min-w-0 xl:block">
                          <p className={cn("text-[11px] font-medium uppercase tracking-[0.22em]", isActive || isComplete ? "text-foreground" : "text-foreground/40")}>{item.label}</p>
                        </div>
                      </div>
                      {index < steps.length - 1 ? (
                        <div className={cn("hidden h-px flex-1 xl:block", step > item.id ? "bg-primary" : "bg-border/60")} />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>

            <form
              className="mt-10 space-y-8"
              onSubmit={(event) => {
                event.preventDefault();
                if (step === 5) {
                  void handleSubmit();
                  return;
                }
                nextStep();
              }}
            >`;

// Replace from 'return (' to 'onSubmit={(event) => {'
const regex = /return\s*\(\s*<div className="mx-auto[^]*?onSubmit=\{\(event\) => \{/m;
content = content.replace(regex, newReturn);


// We also need to fix the buttons below that might be using older classes.
// For the payment tab and AuthField they look okay.

fs.writeFileSync(path, content, 'utf8');
console.log('Register page refactored successfully.');
