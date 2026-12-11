export function formatRelativeTime(timestamp: number): string {
  const delta = timestamp - Date.now();
  const absolute = Math.abs(delta);

  if (absolute < 45_000) return "just now";

  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 365 * 24 * 60 * 60 * 1000],
    ["month", 30 * 24 * 60 * 60 * 1000],
    ["week", 7 * 24 * 60 * 60 * 1000],
    ["day", 24 * 60 * 60 * 1000],
    ["hour", 60 * 60 * 1000],
    ["minute", 60 * 1000],
  ];

  for (const [unit, size] of units) {
    if (absolute >= size) {
      return formatter.format(Math.round(delta / size), unit);
    }
  }

  return formatter.format(Math.round(delta / 1000), "second");
}

export function formatFullDate(timestamp: number): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(timestamp));
}
