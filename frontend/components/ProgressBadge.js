const statusConfig = {
  GOT_IT: { label: 'Got It', className: 'bg-green-100 text-green-800' },
  NEEDS_WORK: { label: 'Needs Work', className: 'bg-yellow-100 text-yellow-800' },
  SKIPPED: { label: 'Skipped', className: 'bg-gray-100 text-gray-600' },
};

export default function ProgressBadge({ status }) {
  const config = statusConfig[status] || statusConfig.SKIPPED;
  return (
    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${config.className}`}>
      {config.label}
    </span>
  );
}
