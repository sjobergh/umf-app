import type { EventFormInput } from "./api";

export const emptyForm: EventFormInput = {
  name: "",
  description: "",
  startDate: "",
  endDate: "",
  active: false,
  ongoing: false,
};

export function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function toDateTimeInputValue(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 16);

  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function formatDateTime(value: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function normalizeForm(form: EventFormInput): EventFormInput {
  return {
    ...form,
    name: form.name.trim(),
    description: form.description?.trim() || null,
  };
}

export function isFormValid(form: EventFormInput): boolean {
  return form.name.trim().length > 0 && form.startDate.length > 0 && form.endDate.length > 0;
}
