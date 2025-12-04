export function formatDateForDisplay(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

export function formatDatePath(date: string): string {
  return date; // Already in YYYY-MM-DD format
}

export function getImagePath(cityId: string, date: string, hour: number): string {
  return `/weather-images/${cityId}/${date}/${String(hour).padStart(2, "0")}.png`;
}

export function getWeatherDataPath(cityId: string, date: string): string {
  return `/data/weather/${cityId}/${date}.json`;
}

export function getDaysInDecember2025(): string[] {
  const days: string[] = [];
  for (let day = 1; day <= 30; day++) {
    days.push(`2025-12-${String(day).padStart(2, "0")}`);
  }
  return days;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
