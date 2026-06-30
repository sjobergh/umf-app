import type { ActiveEventParticipationStatus } from "@umf/shared/events";
import {
  createActiveEventScenario,
  createMockParticipation,
} from "../../../test/fixtures/mockData";

export function createMockActiveEventParticipationStatus(
  overrides: Partial<ActiveEventParticipationStatus> = {},
): ActiveEventParticipationStatus {
  const scenario = createActiveEventScenario();

  return {
    event: scenario.activeEvent,
    participation: scenario.participation,
    movieSubmissions: [scenario.movieSubmission],
    ...overrides,
  };
}

export function createMockParticipationResponse() {
  return {
    success: true as const,
    data: createMockParticipation({
      id: 5,
      attendance: "Updated attendance",
      participatingDays: ["2026-08-08"],
      foodParticipation: "Updated food",
    }),
  };
}
