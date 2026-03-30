export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#1E1E2D] relative overflow-hidden font-sans">
      {/* Decorative background elements based on the image */}
      <div className="absolute top-1/4 left-1/4 w-[150px] h-[150px] bg-white/2 rounded-3xl rotate-12 z-0"></div>
      <div className="absolute top-[20%] left-[28%] w-[120px] h-[120px] bg-indigo-500/3 rounded-3xl -rotate-6 border border-white/5 z-0"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[180px] h-[180px] bg-white/1 rounded-[40px] border border-dashed border-white/10 z-0"></div>
      
      {/* Content wrapper */}
      <div className="relative z-10 w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
