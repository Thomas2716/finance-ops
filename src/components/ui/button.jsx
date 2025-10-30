export function Button({ className = "", variant = "default", size = "md", ...props }) {
  const base = "inline-flex items-center justify-center rounded-md font-medium transition";
  const sizes = { xs:"h-6 px-2 text-xs", sm:"h-8 px-3 text-sm", md:"h-9 px-4", lg:"h-10 px-5 text-base" };
  const variants = {
    default: "bg-black text-white hover:opacity-90",
    secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
    ghost: "bg-transparent hover:bg-slate-100",
    outline: "border border-slate-300 hover:bg-slate-50",
  };
  return <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props} />;
}
