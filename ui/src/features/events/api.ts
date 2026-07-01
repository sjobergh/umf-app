import type {
  EventDeleteResponse,
  EventListResponse,
  EventOutput,
  EventResponse,
} from "@umf/shared/events";
import { apiClient } from "../../lib/apiClient";

export type ManagedEvent = EventOutput;

export interface EventFormInput {
  name: string;
  description: string | null;
  startDate: string;
  endDate: string;
  active: boolean;
  ongoing: boolean;
}

export async function fetchEvents(): Promise<ManagedEvent[]> {
  const result = await apiClient.get("events").json<EventListResponse>();
  return result.data;
}

export async function createEvent(data: EventFormInput): Promise<EventResponse> {
  return apiClient.post("events", { json: data }).json<EventResponse>();
}

export async function updateEvent(
  id: number,
  data: Partial<EventFormInput>
): Promise<EventResponse> {
  return apiClient.patch(`events/${id}`, { json: data }).json<EventResponse>();
}

export async function deleteEvent(id: number): Promise<EventDeleteResponse> {
  return apiClient.delete(`events/${id}`).json<EventDeleteResponse>();
}
