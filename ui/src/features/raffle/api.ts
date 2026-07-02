import type {
  EventListResponse,
  EventOutput,
  LiveRaffleState,
  LiveRaffleStateResponse,
  LiveRaffleStreamEvent,
  LiveRaffleSessionResponse,
} from "@umf/shared/events";
import { apiClient } from "../../lib/apiClient";
import { getAccessToken } from "../auth/storage";

const apiBaseUrl = import.meta.env.VITE_API_URL || "/api/";

function apiUrl(path: string): string {
  return new URL(path.replace(/^\/+/, ""), new URL(apiBaseUrl, window.location.origin)).toString();
}

export async function fetchActiveEvent(): Promise<EventOutput | null> {
  const result = await apiClient.get("events").json<EventListResponse>();
  return result.data.find((event) => event.active) ?? null;
}

export async function fetchRaffleState(eventId: number): Promise<LiveRaffleState> {
  const result = await apiClient
    .get(`events/${eventId}/raffle/state`)
    .json<LiveRaffleStateResponse>();
  return result.data;
}

export async function startLiveRaffle(eventId: number): Promise<LiveRaffleSessionResponse> {
  return apiClient
    .post(`events/${eventId}/raffle/start`)
    .json<LiveRaffleSessionResponse>();
}

export async function reRaffleLive(eventId: number): Promise<LiveRaffleSessionResponse> {
  return apiClient
    .post(`events/${eventId}/raffle/re-raffle`)
    .json<LiveRaffleSessionResponse>();
}

export async function fetchMovieThumbnail(eventId: number, submissionId: number): Promise<Blob> {
  return apiClient
    .get(`events/${eventId}/movie-submissions/${submissionId}/thumbnail`)
    .blob();
}

export async function connectRaffleStream({
  eventId,
  signal,
  onEvent,
}: {
  eventId: number;
  signal: AbortSignal;
  onEvent: (event: LiveRaffleStreamEvent, data: LiveRaffleState) => void;
}): Promise<void> {
  const token = getAccessToken();
  const response = await fetch(apiUrl(`events/${eventId}/raffle/stream`), {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    signal,
  });

  if (!response.ok || !response.body) {
    throw new Error("Failed to connect raffle stream");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (!signal.aborted) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() ?? "";

    for (const chunk of chunks) {
      const lines = chunk.split("\n").filter((line) => !line.startsWith(":"));
      const eventLine = lines.find((line) => line.startsWith("event:"));
      const dataLines = lines.filter((line) => line.startsWith("data:"));
      if (!eventLine || dataLines.length === 0) continue;

      const event = eventLine.slice("event:".length).trim() as LiveRaffleStreamEvent;
      const data = JSON.parse(dataLines.map((line) => line.slice("data:".length).trim()).join("\n")) as LiveRaffleState;
      onEvent(event, data);
    }
  }
}
