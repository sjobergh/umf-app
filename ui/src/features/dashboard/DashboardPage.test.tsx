import { HttpResponse, http } from "msw";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { DashboardPage } from "./DashboardPage";
import { renderWithProviders } from "../../test/renderWithProviders";
import { server } from "../../test/server";
import {
  createMockActiveEventParticipationStatus,
  createMockParticipationResponse,
} from "../../test/mockApiData";

describe("DashboardPage", () => {
  it("renders active event, participation, and movie submission from mock API data", async () => {
    const status = createMockActiveEventParticipationStatus();

    server.use(
      http.get("*/api/active-event-participation", () =>
        HttpResponse.json({ success: true, data: status }),
      ),
      http.get("*/api/events/:eventId/food-menus/active", () =>
        HttpResponse.json({ success: true, data: null }),
      ),
    );

    renderWithProviders(<DashboardPage />);

    expect(screen.getByText(/loading dashboard/i)).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: status.event.name })).toBeInTheDocument();
    expect(screen.getByText(/raffle ticket count: 5/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /participation details/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /movie submission/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: status.movieSubmissions[0].title })).toBeInTheDocument();
  });

  it("saves participation by calling the mocked API", async () => {
    const status = createMockActiveEventParticipationStatus();
    const participationResponse = createMockParticipationResponse();
    let receivedBody: unknown;

    server.use(
      http.get("*/api/active-event-participation", () =>
        HttpResponse.json({ success: true, data: status }),
      ),
      http.get("*/api/events/:eventId/food-menus/active", () =>
        HttpResponse.json({ success: true, data: null }),
      ),
      http.put("*/api/active-event-participation/participation", async ({ request }) => {
        receivedBody = await request.json();
        return HttpResponse.json(participationResponse, { status: 200 });
      }),
    );

    const user = userEvent.setup();
    renderWithProviders(<DashboardPage />);

    await screen.findByRole("heading", { name: status.event.name });
    await user.click(screen.getByRole("button", { name: /update participation/i }));

    await waitFor(() => {
      expect(receivedBody).toMatchObject({
        attendance: status.participation?.attendance,
        foodParticipation: status.participation?.foodParticipation,
        participatingDays: status.participation?.participatingDays,
      });
    });
    expect(await screen.findByText(/participation details saved/i)).toBeInTheDocument();
  });

  it("hides dashboard edit fields when the active event is ongoing", async () => {
    const status = createMockActiveEventParticipationStatus({
      event: {
        ...createMockActiveEventParticipationStatus().event,
        ongoing: true,
      },
    });

    server.use(
      http.get("*/api/active-event-participation", () =>
        HttpResponse.json({ success: true, data: status }),
      ),
      http.get("*/api/events/:eventId/food-menus/active", () =>
        HttpResponse.json({ success: true, data: null }),
      ),
    );

    renderWithProviders(<DashboardPage />);

    await screen.findByRole("heading", { name: status.event.name });

    expect(screen.getByText(/participation editing is closed/i)).toBeInTheDocument();
    expect(screen.getByText(/movie submission editing is closed/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /update participation/i })).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/movie title/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /edit/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /delete/i })).not.toBeInTheDocument();
  });

  it("shows an empty-state message when there is no active event", async () => {
    server.use(
      http.get("*/api/active-event-participation", () =>
        HttpResponse.json({ success: true, data: null }),
      ),
    );

    renderWithProviders(<DashboardPage />);

    expect(await screen.findByRole("heading", { name: /no active event/i })).toBeInTheDocument();
    expect(screen.getByText(/administrator needs to create and activate an event/i)).toBeInTheDocument();
  });
});
