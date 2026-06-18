import type { ComponentPropsWithoutRef, ReactNode } from "react";
import "./FilmCheckbox.css";

export type FilmCheckboxProps = Omit<ComponentPropsWithoutRef<"input">, "type" | "children"> & {
  label?: ReactNode;
  className?: string;
};

export function FilmCheckbox({ label, className, disabled, ...inputProps }: FilmCheckboxProps) {
  const rootClassName = ["film-checkbox", disabled ? "film-checkbox--disabled" : null, className]
    .filter(Boolean)
    .join(" ");

  return (
    <label className={rootClassName}>
      <input className="film-checkbox__input" type="checkbox" disabled={disabled} {...inputProps} />
      <span className="film-checkbox__frame" aria-hidden="true">
        <svg
          className="film-checkbox__checkmark"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path className="film-checkbox__checkmark-path" d="M5 12l4.5 4.5L19 7" pathLength="1" />
        </svg>
      </span>
      {label ? <span className="film-checkbox__label">{label}</span> : null}
    </label>
  );
}
