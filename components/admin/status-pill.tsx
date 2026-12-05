export function StatusPill({ status }: { status: "draft" | "published" }) {
  const published = status === "published";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-small font-medium ${
        published ? "bg-success/15 text-success" : "bg-warning/15 text-warning"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${published ? "bg-success" : "bg-warning"}`}
      />
      {published ? "Published" : "Draft"}
    </span>
  );
}
