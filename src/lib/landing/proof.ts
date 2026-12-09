const MS_PER_DAY = 86_400_000;

export function humanizeAge(iso: string, now = Date.now()): string {
  const days = Math.round((now - Date.parse(iso)) / MS_PER_DAY);
  if (days <= 0) {
    return "today";
  }

  if (days === 1) {
    return "yesterday";
  }

  if (days < 30) {
    return `${days} days ago`;
  }

  const months = Math.round(days / 30);

  return months <= 1 ? "last month" : `${months} months ago`;
}
