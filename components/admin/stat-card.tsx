import Link from "next/link";

export function StatCard({
  label,
  value,
  detail,
  href,
}: {
  label: string;
  value: number;
  detail?: string;
  href?: string;
}) {
  const body = (
    <>
      <p className="text-small font-medium text-muted">{label}</p>
      <p className="tnum mt-1 font-display text-h1 font-extrabold">
        {value.toLocaleString("en-NG")}
      </p>
      {detail && <p className="mt-1 text-small text-muted">{detail}</p>}
    </>
  );
  const base = "block rounded-lg bg-surface p-4";
  return href ? (
    <Link href={href} className={`${base} hover:bg-surface-2`}>
      {body}
    </Link>
  ) : (
    <div className={base}>{body}</div>
  );
}
