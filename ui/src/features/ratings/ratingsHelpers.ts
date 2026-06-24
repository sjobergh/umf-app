import type { RateableMovieRatingOutput } from "@umf/shared/events";
import type { RatingFormValue } from "./types";

export function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function buildRatingForm(items: RateableMovieRatingOutput[]): Record<number, RatingFormValue> {
  return Object.fromEntries(
    items.map((item) => [
      item.presentedMovie.id,
      {
        rating: item.rating?.rating ?? 0,
        refrained: item.rating?.refrained ?? false,
      },
    ]),
  );
}
