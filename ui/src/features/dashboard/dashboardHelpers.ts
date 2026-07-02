import type { MovieSubmissionOutput } from "@umf/shared/events";
import type { MovieForm } from "./types";

export function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function toLocalDateInput(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);

  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 10);
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export function buildEventDays(startDate: string, endDate: string): string[] {
  const start = new Date(toLocalDateInput(startDate));
  const end = new Date(toLocalDateInput(endDate));
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return [];

  const days: string[] = [];
  const current = new Date(start);
  while (current <= end && days.length < 31) {
    days.push(current.toISOString().slice(0, 10));
    current.setDate(current.getDate() + 1);
  }
  return days;
}

export function movieToForm(movie: MovieSubmissionOutput): MovieForm {
  return {
    id: movie.id,
    title: movie.title,
    imdbId: movie.imdbId ?? "",
    format: movie.format ?? "",
    durationMinutes: movie.durationMinutes?.toString() ?? "",
  };
}

export function formatDurationMinutes(value: number | null): string {
  return value ? `${value} min` : "Duration unknown";
}
