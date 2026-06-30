import request from "supertest";
import { describe, expect, it } from "vitest";
import { Role } from "@umf/shared/users";
import { app } from "../app.js";
import { generateAccessToken } from "../utils/jwt.js";
import { seedActiveEventScenario } from "../test/seedTestData.js";
import { mockPasswords } from "../../../test/fixtures/mockData";

function authHeader(user: { id: number; username: string; role: string }): string {
  const role = user.role === Role.ADMIN ? Role.ADMIN : Role.USER;
  return `Bearer ${generateAccessToken({ userId: user.id, username: user.username, role })}`;
}

describe("auth routes with seeded users", () => {
  it("logs in a mock user and returns tokens", async () => {
    const scenario = await seedActiveEventScenario();

    const response = await request(app)
      .post("/api/auth/login")
      .send({ username: scenario.user.username, password: mockPasswords.user })
      .expect(200);

    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.refreshToken).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({
      id: scenario.user.id,
      username: scenario.user.username,
      role: Role.USER,
      raffleTickets: scenario.user.raffleTickets,
    });
  });

  it("rejects invalid credentials", async () => {
    const scenario = await seedActiveEventScenario();

    const response = await request(app)
      .post("/api/auth/login")
      .send({ username: scenario.user.username, password: "wrong-password" })
      .expect(401);

    expect(response.body.errors[0].message).toBe("Invalid credentials");
  });

  it("returns the current authenticated user", async () => {
    const scenario = await seedActiveEventScenario();

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", authHeader(scenario.admin))
      .expect(200);

    expect(response.body).toMatchObject({
      userId: scenario.admin.id,
      username: scenario.admin.username,
      role: Role.ADMIN,
      raffleTickets: scenario.admin.raffleTickets,
    });
  });
});

describe("event routes with mock data", () => {
  it("lists events for authenticated users", async () => {
    const scenario = await seedActiveEventScenario();

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", authHeader(scenario.user))
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(2);
    expect(response.body.data[0]).toMatchObject({
      id: scenario.activeEvent.id,
      name: scenario.activeEvent.name,
      active: true,
    });
  });

  it("allows admins to create an inactive event", async () => {
    const scenario = await seedActiveEventScenario();

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", authHeader(scenario.admin))
      .send({
        name: "UMF Winter Test",
        description: "Admin-created test event",
        startDate: "2026-12-01T12:00:00.000Z",
        endDate: "2026-12-02T12:00:00.000Z",
        active: false,
      })
      .expect(201);

    expect(response.body.data).toMatchObject({
      name: "UMF Winter Test",
      active: false,
    });
  });

  it("forbids normal users from creating events", async () => {
    const scenario = await seedActiveEventScenario();

    await request(app)
      .post("/api/events")
      .set("Authorization", authHeader(scenario.user))
      .send({
        name: "Forbidden Event",
        startDate: "2026-12-01T12:00:00.000Z",
        endDate: "2026-12-02T12:00:00.000Z",
        active: false,
      })
      .expect(403);
  });
});

describe("active event participation with mock data", () => {
  it("returns active event status for the current user", async () => {
    const scenario = await seedActiveEventScenario();

    const response = await request(app)
      .get("/api/active-event-participation")
      .set("Authorization", authHeader(scenario.user))
      .expect(200);

    expect(response.body.data.event).toMatchObject({
      id: scenario.activeEvent.id,
      name: scenario.activeEvent.name,
    });
    expect(response.body.data.participation).toMatchObject({
      userId: scenario.user.id,
      participatingDays: scenario.participation.participatingDays,
    });
    expect(response.body.data.movieSubmissions[0]).toMatchObject({
      title: scenario.movieSubmission.title,
    });
  });

  it("upserts participation for a user without existing participation", async () => {
    const scenario = await seedActiveEventScenario();

    const response = await request(app)
      .put("/api/active-event-participation/participation")
      .set("Authorization", authHeader(scenario.otherUser))
      .send({
        attendance: "Saturday only",
        participatingDays: ["2026-08-08"],
        foodParticipation: "No restrictions",
      })
      .expect(201);

    expect(response.body.data).toMatchObject({
      eventId: scenario.activeEvent.id,
      userId: scenario.otherUser.id,
      attendance: "Saturday only",
      participatingDays: ["2026-08-08"],
    });
  });
});

describe("movie submissions with mock data", () => {
  it("allows a user to create, update, and delete their own submission", async () => {
    const scenario = await seedActiveEventScenario();

    const createResponse = await request(app)
      .post(`/api/events/${scenario.activeEvent.id}/movie-submissions`)
      .set("Authorization", authHeader(scenario.admin))
      .send({
        userId: scenario.admin.id,
        title: "Blade Runner",
        imdbId: "tt0083658",
        format: "4K UHD",
      })
      .expect(201);

    const submissionId = createResponse.body.data.id;

    const updateResponse = await request(app)
      .patch(`/api/events/${scenario.activeEvent.id}/movie-submissions/${submissionId}`)
      .set("Authorization", authHeader(scenario.admin))
      .send({ title: "Blade Runner Final Cut", imdbId: "tt0083658", format: "4K UHD" })
      .expect(200);

    expect(updateResponse.body.data.title).toBe("Blade Runner Final Cut");

    const deleteResponse = await request(app)
      .delete(`/api/events/${scenario.activeEvent.id}/movie-submissions/${submissionId}`)
      .set("Authorization", authHeader(scenario.admin))
      .expect(200);

    expect(deleteResponse.body.data.id).toBe(submissionId);
  });

  it("forbids a user from updating another user's submission", async () => {
    const scenario = await seedActiveEventScenario();

    await request(app)
      .patch(`/api/events/${scenario.activeEvent.id}/movie-submissions/${scenario.otherMovieSubmission.id}`)
      .set("Authorization", authHeader(scenario.user))
      .send({ title: "Not allowed" })
      .expect(403);
  });
});
