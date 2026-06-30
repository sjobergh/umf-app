import type {
  ActiveEventParticipationStatus,
  ActiveEventParticipationStatusResponse,
  EventAttendantResponse,
  EventParticipationInput,
  MovieSubmissionInput,
  MovieSubmissionResponse,
} from "@umf/shared/events";
import { apiClient } from "../../lib/apiClient";

export async function fetchActiveEventParticipation(): Promise<ActiveEventParticipationStatus | null> {
  const result = await apiClient
    .get("active-event-participation")
    .json<ActiveEventParticipationStatusResponse>();
  return result.data;
}

export async function saveParticipation(
  data: EventParticipationInput,
): Promise<EventAttendantResponse> {
  return apiClient
    .put("active-event-participation/participation", { json: data })
    .json<EventAttendantResponse>();
}

export async function createMovieSubmission(
  eventId: number,
  data: MovieSubmissionInput,
): Promise<MovieSubmissionResponse> {
  return apiClient
    .post(`events/${eventId}/movie-submissions`, { json: data })
    .json<MovieSubmissionResponse>();
}

export async function updateMovieSubmission(
  eventId: number,
  submissionId: number,
  data: MovieSubmissionInput,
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
  file: Blob,
): Promise<MovieSubmissionResponse> {
  return apiClient
    .put(`events/${eventId}/movie-submissions/${submissionId}/thumbnail`, {
      body: file,
      headers: { "Content-Type": file.type },
    })
    .json<MovieSubmissionResponse>();
}

export async function fetchMovieSubmissionThumbnail(
  eventId: number,
  submissionId: number,
): Promise<Blob> {
  return apiClient
    .get(`events/${eventId}/movie-submissions/${submissionId}/thumbnail`)
    .blob();
}

export async function deleteMovieSubmissionThumbnail(
  eventId: number,
  submissionId: number,
): Promise<MovieSubmissionResponse> {
  return apiClient
    .delete(`events/${eventId}/movie-submissions/${submissionId}/thumbnail`)
    .json<MovieSubmissionResponse>();
}
