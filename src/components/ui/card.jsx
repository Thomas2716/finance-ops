// ...existing code...
export function Card({ className = "", ...props }) {
  return <div className={`rounded-xl border border-slate-200 bg-white ${className}`} {...props} />;
}
export function CardHeader({ className = "", ...props }) {
  return <div className={`p-4 border-b border-slate-100 ${className}`} {...props} />;
}
export function CardTitle({ className = "", children, ...props }) {
  return <h3 className={`text-lg font-semibold ${className}`} {...props}>{children}</h3>;
}
export function CardContent({ className = "", ...props }) {
  return <div className={`p-4 ${className}`} {...props} />;
}
// ...existing code...