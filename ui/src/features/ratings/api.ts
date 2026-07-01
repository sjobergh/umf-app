import type {
  CalculatedMovieRatingListOutput,
  CalculatedMovieRatingListResponse,
  MovieRatingBatchInput,
  RateableMovieRatingListOutput,
  RateableMovieRatingListResponse,
} from "@umf/shared/events";
import { apiClient } from "../../lib/apiClient";

export async function fetchMyMovieRatings(eventId: number): Promise<RateableMovieRatingListOutput> {
  const result = await apiClient
    .get(`events/${eventId}/movie-ratings/me`)
    .json<RateableMovieRatingListResponse>();
  return result.data;
}

export async function saveMyMovieRatings(
  eventId: number,
  data: MovieRatingBatchInput,
): Promise<RateableMovieRatingListOutput> {
  const result = await apiClient
    .put(`events/${eventId}/movie-ratings/me`, { json: data })
    .json<RateableMovieRatingListResponse>();
  return result.data;
}

export async function fetchCalculatedMovieRatings(eventId: number): Promise<CalculatedMovieRatingListOutput> {
  const result = await apiClient
    .get(`events/${eventId}/movie-ratings/summary`)
    .json<CalculatedMovieRatingListResponse>();
  return result.data;
}

export async function fetchMovieThumbnail(eventId: number, submissionId: number): Promise<Blob> {
  return apiClient
    .get(`events/${eventId}/movie-submissions/${submissionId}/thumbnail`)
    .blob();
}
