import type {
  EventAttendantListResponse,
  EventAttendantResponse,
  EventListResponse,
  EventOutput,
  EventResponse,
  MovieSubmissionInput,
  MovieSubmissionListResponse,
  MovieSubmissionOutput,
  MovieSubmissionResponse,
  PresentedMovieListResponse,
  PresentedMovieOutput,
  PresentedMovieResponse,
} from "@umf/shared/events";
import type { UserGetOutput } from "@umf/shared/users";
import { apiClient } from "../../lib/apiClient";
import type { UserListResponse } from "./api";

export type ActiveEvent = EventOutput;
export type ManagedAttendee = EventAttendantResponse["data"];
export type ManagedSubmission = MovieSubmissionOutput;
export type ManagedPresentedMovie = PresentedMovieOutput;
export type ManagedUser = UserGetOutput;

export interface AttendeeFormInput {
  eventId: number;
  userId: number;
  attendance: string | null;
  participatingDays: string[];
  foodParticipation: string | null;
}

export interface SubmissionFormInput extends MovieSubmissionInput {
  userId: number;
}

export async function fetchActiveEvent(): Promise<ActiveEvent | null> {
  const result = await apiClient.get("events").json<EventListResponse>();
  return result.data.find((event) => event.active) ?? null;
}

export async function updateActiveEventOngoing(eventId: number, ongoing: boolean): Promise<EventResponse> {
  return apiClient.patch(`events/${eventId}`, { json: { ongoing } }).json<EventResponse>();
}

export async function fetchUsers(): Promise<ManagedUser[]> {
  const result = await apiClient.get("users").json<UserListResponse>();
  return result.data;
}

export async function fetchEventAttendees(eventId: number): Promise<ManagedAttendee[]> {
  const result = await apiClient
    .get("event-attendants", { searchParams: { eventId: String(eventId) } })
    .json<EventAttendantListResponse>();
  return result.data;
}

export async function createEventAttendee(data: AttendeeFormInput): Promise<EventAttendantResponse> {
  return apiClient.post("event-attendants", { json: data }).json<EventAttendantResponse>();
}

export async function updateEventAttendee(
  attendeeId: number,
  data: AttendeeFormInput,
): Promise<EventAttendantResponse> {
  return apiClient
    .patch(`event-attendants/${attendeeId}`, { json: data })
    .json<EventAttendantResponse>();
}

export async function deleteEventAttendee(attendeeId: number): Promise<EventAttendantResponse> {
  return apiClient.delete(`event-attendants/${attendeeId}`).json<EventAttendantResponse>();
}

export async function fetchMovieSubmissions(eventId: number): Promise<ManagedSubmission[]> {
  const result = await apiClient
    .get(`events/${eventId}/movie-submissions`)
    .json<MovieSubmissionListResponse>();
  return result.data;
}

export async function createMovieSubmission(
  eventId: number,
  data: SubmissionFormInput,
): Promise<MovieSubmissionResponse> {
  return apiClient
    .post(`events/${eventId}/movie-submissions`, { json: data })
    .json<MovieSubmissionResponse>();
}

export async function updateMovieSubmission(
  eventId: number,
  submissionId: number,
  data: SubmissionFormInput,
): Promise<MovieSubmissionResponse> {
  return apiClient
    .patch(`events/${eventId}/movie-submissions/${submissionId}`, { json: data })
    .json<MovieSubmissionResponse>();
}

export async function deleteMovieSubmission(
  eventId: number,
  submissionId: number,
): Promise<MovieSubmissionResponse> {
  return apiClient
    .delete(`events/${eventId}/movie-submissions/${submissionId}`)
    .json<MovieSubmissionResponse>();
}

export async function uploadMovieSubmissionThumbnail(
  eventId: number,
  submissionId: number,
  file: File,
): Promise<MovieSubmissionResponse> {
  return apiClient
    .put(`events/${eventId}/movie-submissions/${submissionId}/thumbnail`, {
      body: file,
      headers: { "Content-Type": file.type },
    })
    .json<MovieSubmissionResponse>();
}

export async function fetchPresentedMovies(eventId: number): Promise<ManagedPresentedMovie[]> {
  const result = await apiClient
    .get(`events/${eventId}/presented-movies`)
    .json<PresentedMovieListResponse>();
  return result.data;
}

export async function raffleNextMovie(eventId: number): Promise<PresentedMovieResponse> {
  return apiClient
    .post(`events/${eventId}/presented-movies/raffle`)
    .json<PresentedMovieResponse>();
}

export async function reRaffleLatestMovie(eventId: number): Promise<PresentedMovieResponse> {
  return apiClient
    .post(`events/${eventId}/presented-movies/re-raffle`)
    .json<PresentedMovieResponse>();
}

export async function acceptPresentedMovie(
  eventId: number,
  presentedMovieId: number,
): Promise<PresentedMovieResponse> {
  return apiClient
    .post(`events/${eventId}/presented-movies/${presentedMovieId}/accept`)
    .json<PresentedMovieResponse>();
}

export async function startPresentedMovieViewing(
  eventId: number,
  presentedMovieId: number,
): Promise<PresentedMovieResponse> {
  return apiClient
    .post(`events/${eventId}/presented-movies/${presentedMovieId}/start-viewing`)
    .json<PresentedMovieResponse>();
}

export async function endPresentedMovie(
  eventId: number,
  presentedMovieId: number,
): Promise<PresentedMovieResponse> {
  return apiClient
    .post(`events/${eventId}/presented-movies/${presentedMovieId}/end`)
    .json<PresentedMovieResponse>();
}

export async function deletePresentedMovie(
  eventId: number,
  presentedMovieId: number,
): Promise<PresentedMovieResponse> {
  return apiClient
    .delete(`events/${eventId}/presented-movies/${presentedMovieId}`)
    .json<PresentedMovieResponse>();
}
