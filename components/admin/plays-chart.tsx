import { formatDate } from "@/lib/format";

export function PlaysChart({
  data,
}: {
  data: { day: string; plays: number }[];
}) {
  const total = data.reduce((sum, day) => sum + day.plays, 0);
  if (total === 0) {
    return (
      <p className="mt-3 text-muted">
        No plays yet. They appear here once listeners start playing songs.
      </p>
    );
  }

  const width = 600;
  const height = 160;
  const gap = 4;
  const max = Math.max(1, ...data.map((day) => day.plays));
  const barWidth = (width - gap * (data.length - 1)) / data.length;

  return (
    <figure className="mt-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Plays per day, last ${data.length} days: ${total} in total`}
        className="h-40 w-full"
      >
        {data.map((day, index) => {
          const barHeight =
            day.plays > 0
              ? Math.max(2, (day.plays / max) * (height - 4))
              : 0;
          return (
            <rect
              key={day.day}
              x={index * (barWidth + gap)}
              y={height - barHeight}
              width={barWidth}
              height={barHeight}
              rx={2}
              className={
                index === data.length - 1 ? "fill-text" : "fill-muted"
              }
            >
              <title>{`${formatDate(day.day)}: ${day.plays} plays`}</title>
            </rect>
          );
        })}
      </svg>
      <figcaption className="tnum mt-2 flex justify-between text-small text-muted">
        <span>{formatDate(data[0].day)}</span>
        <span>{formatDate(data[data.length - 1].day)}</span>
      </figcaption>
      <table className="sr-only">
        <caption>Plays per day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Plays</th>
          </tr>
        </thead>
        <tbody>
          {data.map((day) => (
            <tr key={day.day}>
              <td>{formatDate(day.day)}</td>
              <td>{day.plays}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
