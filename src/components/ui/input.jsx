export function Input({ className = "", ...props }) {
  return (
    <input
      className={`h-10 px-3 rounded-md border border-slate-300 outline-none focus:ring-2 focus:ring-slate-200 ${className}`}
      {...props}
    />
  );
}
