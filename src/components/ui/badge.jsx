export function Badge({ className = "", variant = "default", ...props }) {
  const variants = { default: "bg-black text-white", outline: "border border-slate-300 text-slate-700" };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs ${variants[variant]} ${className}`} {...props} />;
}
