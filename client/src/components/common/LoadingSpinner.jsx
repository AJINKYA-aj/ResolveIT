export default function LoadingSpinner({ full = false, label = 'Loading…' }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-gray-500 ${full ? 'min-h-screen' : 'py-12'}`} role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
