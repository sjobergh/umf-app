import type {
  AttendeeFormInput,
  ManagedAttendee,
  ManagedSubmission,
  ManagedUser,
  SubmissionFormInput,
} from "./activeEventApi";

export interface AttendeeFormState {
  userId: string;
  attendance: string;
  participatingDays: string;
  foodParticipation: string;
}

export interface SubmissionFormState {
  userId: string;
  title: string;
  imdbId: string;
  format: string;
}

export const emptyAttendeeForm: AttendeeFormState = {
  userId: "",
  attendance: "",
  participatingDays: "",
  foodParticipation: "",
};

export const emptySubmissionForm: SubmissionFormState = {
  userId: "",
  title: "",
  imdbId: "",
  format: "",
};

export function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

export function formatDays(days: string[]): string {
  return days.length > 0 ? days.join(", ") : "—";
}

export function userLabel(user?: ManagedUser): string {
  if (!user) return "Unknown user";
  return `${user.realname} (${user.username})`;
}

function splitDays(value: string): string[] {
  return value
    .split(",")
    .map((day) => day.trim())
    .filter(Boolean);
}

export function attendeeToForm(attendee: ManagedAttendee): AttendeeFormState {
  return {
    userId: String(attendee.userId),
    attendance: attendee.attendance ?? "",
    participatingDays: attendee.participatingDays.join(", "),
    foodParticipation: attendee.foodParticipation ?? "",
  };
}

export function submissionToForm(submission: ManagedSubmission): SubmissionFormState {
  return {
    userId: String(submission.userId),
    title: submission.title,
    imdbId: submission.imdbId ?? "",
    format: submission.format ?? "",
  };
}

export function normalizeAttendeeForm(eventId: number, form: AttendeeFormState): AttendeeFormInput | null {
  const userId = Number(form.userId);
  const participatingDays = splitDays(form.participatingDays);

  if (!Number.isInteger(userId) || userId <= 0 || participatingDays.length === 0) return null;

  return {
    eventId,
    userId,
    attendance: form.attendance.trim() || null,
    participatingDays,
    foodParticipation: form.foodParticipation.trim() || null,
  };
}

export function normalizeSubmissionForm(form: SubmissionFormState): SubmissionFormInput | null {
  const userId = Number(form.userId);
  const title = form.title.trim();

  if (!Number.isInteger(userId) || userId <= 0 || title.length === 0) return null;

  return {
    userId,
    title,
    imdbId: form.imdbId.trim() || null,
    format: form.format.trim() || null,
  };
}
