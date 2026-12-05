const STYLES = {
  published: { label: "Published", pill: "bg-success/15 text-success", dot: "bg-success" },
  active: { label: "Active", pill: "bg-success/15 text-success", dot: "bg-success" },
  draft: { label: "Draft", pill: "bg-warning/15 text-warning", dot: "bg-warning" },
  suspended: { label: "Suspended", pill: "bg-danger/15 text-danger", dot: "bg-danger" },
} as const;

export type Status = keyof typeof STYLES;

export function StatusPill({ status }: { status: Status }) {
  const s = STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-small font-medium ${s.pill}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
