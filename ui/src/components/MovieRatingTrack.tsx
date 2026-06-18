import { useId, useMemo, useRef, useState } from "react";
import "./MovieRatingTrack.css";

const MIN_RATING = 0;
const MAX_RATING = 5;
const RATING_STEP = 0.25;
const REEL_COUNT = 5;
const STEPS_PER_REEL = 4;
const DEGREES_PER_STEP = 72;

function clampRating(value: number): number {
  return Math.min(MAX_RATING, Math.max(MIN_RATING, value));
}

function normalizeRating(value: number): number {
  return Math.round(clampRating(value) / RATING_STEP) * RATING_STEP;
}

function formatRating(value: number): string {
  return normalizeRating(value).toFixed(2);
}

function ratingIdPart(value: number): string {
  return formatRating(value).replace(".", "-");
}

function getRatingValues(): number[] {
  return Array.from({ length: MAX_RATING / RATING_STEP + 1 }, (_, index) => normalizeRating(index * RATING_STEP));
}

function getRatingFromPointer(container: HTMLDivElement, clientX: number): number {
  const rect = container.getBoundingClientRect();
  const x = Math.min(rect.right, Math.max(rect.left, clientX)) - rect.left;
  const ratio = rect.width === 0 ? 0 : x / rect.width;
  return normalizeRating(ratio * MAX_RATING);
}

function ReelIcon() {
  return (
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="
        M 20 2 a 18 18 0 1 1 0 36 a 18 18 0 1 1 0 -36
        M 20 17.5 a 2.5 2.5 0 1 0 0 5 a 2.5 2.5 0 1 0 0 -5
        M 20 4.5 a 4 4 0 1 0 0 8 a 4 4 0 1 0 0 -8
        M 30.9 12.4 a 4 4 0 1 0 0 8 a 4 4 0 1 0 0 -8
        M 26.8 25.3 a 4 4 0 1 0 0 8 a 4 4 0 1 0 0 -8
        M 13.2 25.3 a 4 4 0 1 0 0 8 a 4 4 0 1 0 0 -8
        M 9.1 12.4 a 4 4 0 1 0 0 8 a 4 4 0 1 0 0 -8
      "
    />
  );
}

export type MovieRatingTrackProps = {
  value: number;
  onChange: (value: number) => void;
  name?: string;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
};

export function MovieRatingTrack({
  value,
  onChange,
  name,
  disabled = false,
  ariaLabel = "Movie rating",
  className,
}: MovieRatingTrackProps) {
  const reactId = useId();
  const groupName = name ?? `${reactId}-movie-rating`;
  const idPrefix = `${reactId}-rating`;
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const selectedValue = normalizeRating(value);
  const ratingValues = useMemo(() => getRatingValues(), []);
  const visibleRatingValues = useMemo(() => ratingValues.slice(1).reverse(), [ratingValues]);
  const reelRotation = (selectedValue / RATING_STEP) * DEGREES_PER_STEP;

  const selectValue = (nextValue: number) => {
    if (!disabled) onChange(normalizeRating(nextValue));
  };

  const selectFromPointer = (clientX: number) => {
    const container = containerRef.current;
    if (!container || disabled) return;

    selectValue(getRatingFromPointer(container, clientX));
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    selectFromPointer(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;

    selectFromPointer(event.clientX);
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  };

  const rootClassName = ["movie-rating-track", disabled ? "movie-rating-track--disabled" : null, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={containerRef}
      className={rootClassName}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <div className="movie-rating-track__film-track" />

      {visibleRatingValues.map((rating) => {
        const ratingStep = Math.round(rating / RATING_STEP);
        const position = ((ratingStep - 1) % STEPS_PER_REEL) + 1;
        const id = `${idPrefix}-${ratingIdPart(rating)}`;

        return (
          <label
            key={rating}
            htmlFor={id}
            className={[
              "movie-rating-track__slice",
              `movie-rating-track__slice--pos-${position}`,
              position === STEPS_PER_REEL ? "movie-rating-track__slice--reel-end" : null,
              rating <= selectedValue ? "movie-rating-track__slice--active" : null,
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <input
              id={id}
              className="movie-rating-track__input"
              type="radio"
              name={groupName}
              value={formatRating(rating)}
              checked={rating === selectedValue}
              disabled={disabled}
              onChange={() => selectValue(rating)}
            />
            <span className="movie-rating-track__fill" />
          </label>
        );
      })}

      <label htmlFor={`${idPrefix}-0-00`} className="movie-rating-track__zero-zone">
        <input
          id={`${idPrefix}-0-00`}
          className="movie-rating-track__input"
          type="radio"
          name={groupName}
          value="0.00"
          checked={selectedValue === 0}
          disabled={disabled}
          onChange={() => selectValue(0)}
        />
      </label>

      <div className="movie-rating-track__reels-overlay" aria-hidden="true">
        {Array.from({ length: REEL_COUNT }, (_, index) => (
          <svg
            key={index}
            viewBox="0 0 40 40"
            className="movie-rating-track__reel"
            style={{ transform: `rotate(${reelRotation}deg)` }}
          >
            <ReelIcon />
          </svg>
        ))}
      </div>

      <div className="movie-rating-track__display-strip" aria-hidden="true">
        <span className="movie-rating-track__value">{formatRating(selectedValue)}</span>
      </div>
    </div>
  );
}
