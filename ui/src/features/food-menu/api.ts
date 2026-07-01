import type {
  ActiveFoodMenuResponse,
  EventListResponse,
  EventOutput,
  FoodMenuInput,
  FoodMenuListResponse,
  FoodMenuOutput,
  FoodMenuResponse,
  FoodMenuUpdateInput,
} from "@umf/shared/events";
import { apiClient } from "../../lib/apiClient";

export type FoodMenu = FoodMenuOutput;
export type FoodMenuFormInput = FoodMenuInput;
export type FoodMenuFormUpdate = FoodMenuUpdateInput;
export type FoodMenuEvent = EventOutput;

export async function fetchEvents(): Promise<FoodMenuEvent[]> {
  const result = await apiClient.get("events").json<EventListResponse>();
  return result.data;
}

export async function fetchActiveEvent(): Promise<FoodMenuEvent | null> {
  const events = await fetchEvents();
  return events.find((event) => event.active) ?? null;
}

export async function fetchFoodMenus(eventId: number): Promise<FoodMenu[]> {
  const result = await apiClient
    .get(`events/${eventId}/food-menus`)
    .json<FoodMenuListResponse>();
  return result.data;
}

export async function fetchActiveFoodMenu(eventId: number): Promise<FoodMenu | null> {
  const result = await apiClient
    .get(`events/${eventId}/food-menus/active`)
    .json<ActiveFoodMenuResponse>();
  return result.data;
}

export async function createFoodMenu(eventId: number, data: FoodMenuFormInput): Promise<FoodMenuResponse> {
  return apiClient
    .post(`events/${eventId}/food-menus`, { json: data })
    .json<FoodMenuResponse>();
}

export async function updateFoodMenu(
  eventId: number,
  menuId: number,
  data: FoodMenuFormUpdate,
): Promise<FoodMenuResponse> {
  return apiClient
    .patch(`events/${eventId}/food-menus/${menuId}`, { json: data })
    .json<FoodMenuResponse>();
}

export async function activateFoodMenu(eventId: number, menuId: number): Promise<FoodMenuResponse> {
  return apiClient
    .post(`events/${eventId}/food-menus/${menuId}/activate`)
    .json<FoodMenuResponse>();
}

export async function deleteFoodMenu(eventId: number, menuId: number): Promise<FoodMenuResponse> {
  return apiClient
    .delete(`events/${eventId}/food-menus/${menuId}`)
    .json<FoodMenuResponse>();
}
