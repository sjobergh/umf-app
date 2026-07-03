import request from "supertest";
import { describe, expect, it } from "vitest";
import { LiveRaffleStatus, PresentedMovieStatus } from "@umf/shared/events";
import { Role } from "@umf/shared/users";
import { app } from "../app.js";
import { db } from "../db/db.js";
import { generateAccessToken } from "../utils/jwt.js";
import { seedActiveEventScenario } from "../test/seedTestData.js";
import { mockPasswords } from "../../../test/fixtures/mockData";

function authHeader(user: { id: number; username: string; role: string }): string {
  const role = user.role === Role.ADMIN ? Role.ADMIN : Role.USER;
  return `Bearer ${generateAccessToken({ userId: user.id, username: user.username, role })}`;
}

async function seedCompletedRaffle(scenario: Awaited<ReturnType<typeof seedActiveEventScenario>>, status = PresentedMovieStatus.RAFFLED): Promise<void> {
  const now = new Date("2026-08-07T18:00:00.000Z").toISOString();
  const candidates = [
    {
      movieSubmissionId: scenario.movieSubmission.id,
      title: scenario.movieSubmission.title,
      format: scenario.movieSubmission.format,
      durationMinutes: scenario.movieSubmission.durationMinutes,
      userId: scenario.user.id,
      submitterName: scenario.user.realname,
      raffleTickets: scenario.user.raffleTickets,
    },
    {
      movieSubmissionId: scenario.otherMovieSubmission.id,
      title: scenario.otherMovieSubmission.title,
      format: scenario.otherMovieSubmission.format,
      durationMinutes: scenario.otherMovieSubmission.durationMinutes,
      userId: scenario.otherUser.id,
      submitterName: scenario.otherUser.realname,
      raffleTickets: scenario.otherUser.raffleTickets,
    },
  ];

  await db
    .insertInto("presented_movies")
    .values({
      id: 1,
      event_id: scenario.activeEvent.id,
      movie_submission_id: scenario.movieSubmission.id,
      presented_order: 1,
      presented_at: now,
      ended_at: null,
      status,
    })
    .execute();

  await db
    .insertInto("raffle_sessions")
    .values({
      id: "test-raffle-session",
      event_id: scenario.activeEvent.id,
      status: LiveRaffleStatus.COMPLETED,
      started_at: now,
      reveal_at: now,
      duration_ms: 9000,
      candidates_json: JSON.stringify(candidates),
      winner_movie_submission_id: scenario.movieSubmission.id,
      final_rotation_deg: 1800,
      presented_movie_id: 1,
      created_at: now,
      updated_at: now,
    })
    .execute();
}

async function attachTestThumbnail(eventId: number, submissionId: number): Promise<void> {
  await db
    .updateTable("movie_submissions")
    .set({
      thumbnail_path: `events/${eventId}/movie-submissions/${submissionId}/thumbnail.png`,
      thumbnail_mime_type: "image/png",
      thumbnail_size_bytes: 8,
      thumbnail_source: "upload",
      thumbnail_updated_at: new Date("2026-08-07T18:05:00.000Z").toISOString(),
    })
    .where("id", "=", submissionId)
    .execute();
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

  it("returns the current user's profile including read-only real name", async () => {
    const scenario = await seedActiveEventScenario();

    const response = await request(app)
      .get("/api/users/me")
      .set("Authorization", authHeader(scenario.user))
      .expect(200);

    expect(response.body.data).toMatchObject({
      id: scenario.user.id,
      realname: scenario.user.realname,
      username: scenario.user.username,
      role: Role.USER,
      raffleTickets: scenario.user.raffleTickets,
    });
  });

  it("lets the current user update username and password without changing real name", async () => {
    const scenario = await seedActiveEventScenario();
    const newUsername = "updated-profile-user";
    const newPassword = "new-profile-password";

    const response = await request(app)
      .patch("/api/users/me")
      .set("Authorization", authHeader(scenario.user))
      .send({ username: newUsername, password: newPassword, realname: "Ignored Name" })
      .expect(200);

    expect(response.body.data).toMatchObject({
      id: scenario.user.id,
      realname: scenario.user.realname,
      username: newUsername,
      role: Role.USER,
      raffleTickets: scenario.user.raffleTickets,
    });

    await request(app)
      .post("/api/auth/login")
      .send({ username: newUsername, password: newPassword })
      .expect(200);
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

describe("ongoing active events", () => {
  it("blocks regular user edits while allowing admin edits", async () => {
    const scenario = await seedActiveEventScenario();

    await request(app)
      .patch(`/api/events/${scenario.activeEvent.id}`)
      .set("Authorization", authHeader(scenario.admin))
      .send({ ongoing: true })
      .expect(200);

    await request(app)
      .put("/api/active-event-participation/participation")
      .set("Authorization", authHeader(scenario.user))
      .send({
        attendance: "Trying to change",
        participatingDays: ["2026-08-08"],
        foodParticipation: null,
      })
      .expect(403);

    await request(app)
      .put("/api/active-event-participation/participation")
      .set("Authorization", authHeader(scenario.admin))
      .send({
        attendance: "Admin can still edit",
        participatingDays: ["2026-08-08"],
        foodParticipation: null,
      })
      .expect(201);

    await request(app)
      .patch(`/api/events/${scenario.activeEvent.id}/movie-submissions/${scenario.movieSubmission.id}`)
      .set("Authorization", authHeader(scenario.user))
      .send({ title: "User edit blocked" })
      .expect(403);

    const adminResponse = await request(app)
      .patch(`/api/events/${scenario.activeEvent.id}/movie-submissions/${scenario.movieSubmission.id}`)
      .set("Authorization", authHeader(scenario.admin))
      .send({ title: "Admin edit allowed" })
      .expect(200);

    expect(adminResponse.body.data.title).toBe("Admin edit allowed");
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
        durationMinutes: 117,
      })
      .expect(201);

    const submissionId = createResponse.body.data.id;

    const updateResponse = await request(app)
      .patch(`/api/events/${scenario.activeEvent.id}/movie-submissions/${submissionId}`)
      .set("Authorization", authHeader(scenario.admin))
      .send({ title: "Blade Runner Final Cut", imdbId: "tt0083658", format: "4K UHD", durationMinutes: 118 })
      .expect(200);

    expect(updateResponse.body.data.title).toBe("Blade Runner Final Cut");
    expect(updateResponse.body.data.durationMinutes).toBe(118);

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

  it("stores and serves a movie submission thumbnail through authenticated routes", async () => {
    const scenario = await seedActiveEventScenario();
    const thumbnail = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

    const uploadResponse = await request(app)
      .put(`/api/events/${scenario.activeEvent.id}/movie-submissions/${scenario.movieSubmission.id}/thumbnail`)
      .set("Authorization", authHeader(scenario.admin))
      .set("Content-Type", "image/png")
      .send(thumbnail)
      .expect(200);

    expect(uploadResponse.body.data).toMatchObject({
      id: scenario.movieSubmission.id,
      thumbnailUrl: `/api/events/${scenario.activeEvent.id}/movie-submissions/${scenario.movieSubmission.id}/thumbnail`,
      thumbnailMimeType: "image/png",
      thumbnailSizeBytes: thumbnail.length,
      thumbnailSource: "upload",
    });

    await request(app)
      .get(`/api/events/${scenario.activeEvent.id}/movie-submissions/${scenario.movieSubmission.id}/thumbnail`)
      .expect(401);

    const thumbnailResponse = await request(app)
      .get(`/api/events/${scenario.activeEvent.id}/movie-submissions/${scenario.movieSubmission.id}/thumbnail`)
      .set("Authorization", authHeader(scenario.otherUser))
      .expect(200);

    expect(thumbnailResponse.headers["content-type"]).toBe("image/png");
    expect(Buffer.from(thumbnailResponse.body)).toEqual(thumbnail);

    const deleteResponse = await request(app)
      .delete(`/api/events/${scenario.activeEvent.id}/movie-submissions/${scenario.movieSubmission.id}/thumbnail`)
      .set("Authorization", authHeader(scenario.user))
      .expect(200);

    expect(deleteResponse.body.data.thumbnailUrl).toBeNull();

    await request(app)
      .get(`/api/events/${scenario.activeEvent.id}/movie-submissions/${scenario.movieSubmission.id}/thumbnail`)
      .set("Authorization", authHeader(scenario.user))
      .expect(404);
  });

  it("forbids non-admin users from uploading thumbnails", async () => {
    const scenario = await seedActiveEventScenario();

    await request(app)
      .put(`/api/events/${scenario.activeEvent.id}/movie-submissions/${scenario.movieSubmission.id}/thumbnail`)
      .set("Authorization", authHeader(scenario.user))
      .set("Content-Type", "image/png")
      .send(Buffer.from([1, 2, 3]))
      .expect(403);
  });
});

describe("movie ratings", () => {
  it("shows and accepts ratings only for ended movies", async () => {
    const scenario = await seedActiveEventScenario();
    await seedCompletedRaffle(scenario, PresentedMovieStatus.ENDED);

    await db
      .insertInto("presented_movies")
      .values({
        id: 2,
        event_id: scenario.activeEvent.id,
        movie_submission_id: scenario.otherMovieSubmission.id,
        presented_order: 2,
        presented_at: new Date("2026-08-07T20:00:00.000Z").toISOString(),
        ended_at: null,
        status: PresentedMovieStatus.ACCEPTED,
      })
      .execute();

    const listResponse = await request(app)
      .get(`/api/events/${scenario.activeEvent.id}/movie-ratings/me`)
      .set("Authorization", authHeader(scenario.user))
      .expect(200);

    const listedPresentedMovies = listResponse.body.data.map(
      (item: { presentedMovie: { id: number; status: string } }) => item.presentedMovie,
    );
    expect(listedPresentedMovies).toEqual([
      expect.objectContaining({ id: 1, status: PresentedMovieStatus.ENDED }),
    ]);

    await request(app)
      .put(`/api/events/${scenario.activeEvent.id}/movie-ratings/me`)
      .set("Authorization", authHeader(scenario.user))
      .send({
        ratings: [{
          presentedMovieId: 2,
          bestMovieRating: 4,
          bestAtmosphereRating: 4,
          refrained: false,
        }],
      })
      .expect(400)
      .expect((response) => {
        expect(response.body.error).toBe("Only ended movies can be rated");
      });

    const saveResponse = await request(app)
      .put(`/api/events/${scenario.activeEvent.id}/movie-ratings/me`)
      .set("Authorization", authHeader(scenario.user))
      .send({
        ratings: [{
          presentedMovieId: 1,
          bestMovieRating: 4.5,
          bestAtmosphereRating: 4,
          refrained: false,
        }],
      })
      .expect(200);

    expect(saveResponse.body.data).toHaveLength(1);
    expect(saveResponse.body.data[0]).toMatchObject({
      presentedMovie: { id: 1, status: PresentedMovieStatus.ENDED },
      rating: { bestMovieRating: 4.5, bestAtmosphereRating: 4, refrained: false },
    });
  });
});

describe("admin movie rating summaries", () => {
  it("calculates category averages and restricts summaries to admins", async () => {
    const scenario = await seedActiveEventScenario();
    await seedCompletedRaffle(scenario, PresentedMovieStatus.ENDED);

    const otherAttendant = await db
      .insertInto("event_attendants")
      .values({
        id: 2,
        event_id: scenario.activeEvent.id,
        user_id: scenario.otherUser.id,
        attendance: "attending",
        participating_days: JSON.stringify(["friday"]),
        food_participation: null,
      })
      .returning("id")
      .executeTakeFirstOrThrow();

    await db
      .insertInto("movie_ratings")
      .values([
        {
          event_attendant_id: scenario.participation.id,
          presented_movie_id: 1,
          best_movie_rating: 4.5,
          best_atmosphere_rating: 4,
          refrained: 0,
        },
        {
          event_attendant_id: otherAttendant.id,
          presented_movie_id: 1,
          best_movie_rating: null,
          best_atmosphere_rating: null,
          refrained: 1,
        },
      ])
      .execute();

    await request(app)
      .get(`/api/events/${scenario.activeEvent.id}/movie-ratings/summary`)
      .set("Authorization", authHeader(scenario.user))
      .expect(403);

    const response = await request(app)
      .get(`/api/events/${scenario.activeEvent.id}/movie-ratings/summary`)
      .set("Authorization", authHeader(scenario.admin))
      .expect(200);

    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]).toMatchObject({
      ratingCount: 2,
      refrainedCount: 1,
      bestMovieRating: { average: 4.5, count: 1 },
      bestAtmosphereRating: { average: 4, count: 1 },
      presentedMovie: {
        id: 1,
        movie: {
          title: scenario.movieSubmission.title,
        },
      },
    });
  });
});

describe("presented movie management", () => {
  it("allows admins to delete active-event presented movies and related ratings", async () => {
    const scenario = await seedActiveEventScenario();
    await seedCompletedRaffle(scenario, PresentedMovieStatus.ENDED);

    await db
      .insertInto("movie_ratings")
      .values({
        event_attendant_id: scenario.participation.id,
        presented_movie_id: 1,
        best_movie_rating: 4.5,
        best_atmosphere_rating: 4,
        refrained: 0,
      })
      .execute();

    await request(app)
      .delete(`/api/events/${scenario.activeEvent.id}/presented-movies/1`)
      .set("Authorization", authHeader(scenario.user))
      .expect(403);

    const response = await request(app)
      .delete(`/api/events/${scenario.activeEvent.id}/presented-movies/1`)
      .set("Authorization", authHeader(scenario.admin))
      .expect(200);

    expect(response.body.data).toMatchObject({
      id: 1,
      movie: { title: scenario.movieSubmission.title },
    });

    expect(await db.selectFrom("presented_movies").selectAll().execute()).toHaveLength(0);
    expect(await db.selectFrom("movie_ratings").selectAll().execute()).toHaveLength(0);

    const raffleSession = await db
      .selectFrom("raffle_sessions")
      .select("presented_movie_id")
      .where("id", "=", "test-raffle-session")
      .executeTakeFirstOrThrow();

    expect(raffleSession.presented_movie_id).toBeNull();
  });
});

describe("live raffle state movie visibility", () => {
  it("hides raffled movie names from regular users before acceptance", async () => {
    const scenario = await seedActiveEventScenario();
    await attachTestThumbnail(scenario.activeEvent.id, scenario.movieSubmission.id);
    await attachTestThumbnail(scenario.activeEvent.id, scenario.otherMovieSubmission.id);
    await seedCompletedRaffle(scenario);

    const response = await request(app)
      .get(`/api/events/${scenario.activeEvent.id}/raffle/state`)
      .set("Authorization", authHeader(scenario.user))
      .expect(200);

    expect(response.body.data.session.candidates.map((candidate: { title: string }) => candidate.title)).toEqual([
      "Movie #1",
      "Movie #2",
    ]);
    expect(response.body.data.currentMovie.movie.title).toBe("Movie pending acceptance");
    expect(response.body.data.currentMovie.movie.thumbnailUrl).toBeNull();
    expect(JSON.stringify(response.body.data)).not.toContain(scenario.movieSubmission.title);
    expect(JSON.stringify(response.body.data)).not.toContain(scenario.otherMovieSubmission.title);
    expect(JSON.stringify(response.body.data)).not.toContain(`/movie-submissions/${scenario.movieSubmission.id}/thumbnail`);
    expect(JSON.stringify(response.body.data)).not.toContain(`/movie-submissions/${scenario.otherMovieSubmission.id}/thumbnail`);
  });

  it("reveals movie names and thumbnail to admins and after the movie is accepted", async () => {
    const scenario = await seedActiveEventScenario();
    await attachTestThumbnail(scenario.activeEvent.id, scenario.movieSubmission.id);
    await seedCompletedRaffle(scenario, PresentedMovieStatus.ACCEPTED);

    const userResponse = await request(app)
      .get(`/api/events/${scenario.activeEvent.id}/raffle/state`)
      .set("Authorization", authHeader(scenario.user))
      .expect(200);

    expect(userResponse.body.data.currentMovie.movie.title).toBe(scenario.movieSubmission.title);
    expect(userResponse.body.data.currentMovie.movie.thumbnailUrl).toBe(
      `/api/events/${scenario.activeEvent.id}/movie-submissions/${scenario.movieSubmission.id}/thumbnail`,
    );
    expect(userResponse.body.data.session.candidates[0].title).toBe(scenario.movieSubmission.title);
    expect(userResponse.body.data.session.candidates[1].title).toBe("Movie #2");

    const adminResponse = await request(app)
      .get(`/api/events/${scenario.activeEvent.id}/raffle/state`)
      .set("Authorization", authHeader(scenario.admin))
      .expect(200);

    expect(adminResponse.body.data.session.candidates.map((candidate: { title: string }) => candidate.title)).toEqual([
      scenario.movieSubmission.title,
      scenario.otherMovieSubmission.title,
    ]);
  });
});
