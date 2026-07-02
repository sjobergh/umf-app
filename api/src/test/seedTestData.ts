import { createActiveEventScenario, mockPasswords } from "../../../test/fixtures/mockData";
import { db } from "../db/db.js";
import { hashPassword } from "../utils/password.js";

type ActiveEventScenario = ReturnType<typeof createActiveEventScenario>;

const salt = Buffer.from("umf-api-test-salt").toString("base64");

function userPassword(username: string): string {
  if (username === "admin") return mockPasswords.admin;
  if (username === "other") return mockPasswords.otherUser;
  return mockPasswords.user;
}

export async function seedActiveEventScenario(): Promise<ActiveEventScenario> {
  const scenario = createActiveEventScenario();

  for (const user of [scenario.admin, scenario.user, scenario.otherUser]) {
    await db
      .insertInto("users")
      .values({
        id: user.id,
        realname: user.realname,
        username: user.username,
        password_salt: salt,
        password_hash: hashPassword(userPassword(user.username), salt),
        sign_in_token: user.signInToken,
        role: user.role,
        raffle_tickets: user.raffleTickets,
      })
      .execute();
  }

  for (const event of [scenario.activeEvent, scenario.pastEvent]) {
    await db
      .insertInto("events")
      .values({
        id: event.id,
        name: event.name,
        description: event.description,
        start_date: event.startDate,
        end_date: event.endDate,
        active: event.active ? 1 : 0,
        ongoing: event.ongoing ? 1 : 0,
      })
      .execute();
  }

  await db
    .insertInto("event_attendants")
    .values({
      id: scenario.participation.id,
      event_id: scenario.participation.eventId,
      user_id: scenario.participation.userId,
      attendance: scenario.participation.attendance,
      participating_days: JSON.stringify(scenario.participation.participatingDays),
      food_participation: scenario.participation.foodParticipation,
    })
    .execute();

  for (const submission of [scenario.movieSubmission, scenario.otherMovieSubmission]) {
    await db
      .insertInto("movie_submissions")
      .values({
        id: submission.id,
        event_id: submission.eventId,
        user_id: submission.userId,
        title: submission.title,
        imdb_id: submission.imdbId,
        format: submission.format,
        duration_minutes: submission.durationMinutes,
      })
      .execute();
  }

  return scenario;
}
