import { PresentedMovieStatus } from "@umf/shared/events";
import { Role } from "@umf/shared/users";
import type { Kysely, Transaction } from "kysely";

import { db } from "../src/db/db.js";
import {
  eventAttendantColumns,
  eventAttendantTable,
  eventColumns,
  eventTable,
  movieRatingColumns,
  movieRatingTable,
  movieSubmissionColumns,
  movieSubmissionTable,
  presentedMovieColumns,
  presentedMovieTable,
  userCols,
  userTable,
} from "../src/db/schema.js";
import type { Database } from "../src/db/types.js";
import { hashPassword, makeSalt } from "../src/utils/password.js";

type DbExecutor = Kysely<Database> | Transaction<Database>;

type ParticipantSeed = {
  username: string;
  realname: string;
  raffleTickets: number;
  attendance: string;
  participatingDays: string[];
  foodParticipation: string | null;
  movie: {
    title: string;
    imdbId: string;
    format: string;
    durationMinutes: number;
  };
};

type RatingSeed = {
  rater: string;
  movieOwner: string;
  bestMovieRating: number | null;
  bestAtmosphereRating: number | null;
  refrained?: boolean;
};

const testPassword = process.env.UMF_TEST_DATA_PASSWORD ?? "test123";
const eventName = "UMF Test Festival 2026";
const eventDescription = "Plausible local development data: active festival, attendants, movie submissions, presented movies, and ratings.";
const eventStartDate = "2026-07-03T15:00:00.000Z";
const eventEndDate = "2026-07-05T21:00:00.000Z";

const participants: ParticipantSeed[] = [
  {
    username: "seed-aino",
    realname: "Aino Koskinen",
    raffleTickets: 3,
    attendance: "Koko viikonloppu mukana, saavun perjantaina iltapäivällä.",
    participatingDays: ["2026-07-03", "2026-07-04", "2026-07-05"],
    foodParticipation: "Kasvisruokavalio, mukana yhteisissä ruokailuissa.",
    movie: { title: "The Vast of Night", imdbId: "tt6803046", format: "Blu-ray", durationMinutes: 91 },
  },
  {
    username: "seed-mikko",
    realname: "Mikko Laine",
    raffleTickets: 2,
    attendance: "Mukana perjantai-illasta sunnuntaihin.",
    participatingDays: ["2026-07-03", "2026-07-04", "2026-07-05"],
    foodParticipation: "Syö kaikkea, tuo aamupalatarvikkeita.",
    movie: { title: "Moon", imdbId: "tt1182345", format: "4K UHD", durationMinutes: 97 },
  },
  {
    username: "seed-sara",
    realname: "Sara Virtanen",
    raffleTickets: 1,
    attendance: "Lauantai ja sunnuntai, yöpyy paikan päällä.",
    participatingDays: ["2026-07-04", "2026-07-05"],
    foodParticipation: "Gluteeniton, osallistuu ruokakassaan.",
    movie: { title: "Tampopo", imdbId: "tt0092048", format: "DVD", durationMinutes: 114 },
  },
  {
    username: "seed-jussi",
    realname: "Jussi Nieminen",
    raffleTickets: 2,
    attendance: "Saapuu lauantaina aamupäivällä ja on mukana loppuun asti.",
    participatingDays: ["2026-07-04", "2026-07-05"],
    foodParticipation: "Vegaani, tuo naposteltavaa.",
    movie: { title: "Coherence", imdbId: "tt2866360", format: "Digital file", durationMinutes: 89 },
  },
  {
    username: "seed-emma",
    realname: "Emma Lehtonen",
    raffleTickets: 3,
    attendance: "Koko tapahtuma, auttaa aikataulujen kanssa.",
    participatingDays: ["2026-07-03", "2026-07-04", "2026-07-05"],
    foodParticipation: "Ei rajoitteita, mukana kaikissa ruokailuissa.",
    movie: { title: "Hunt for the Wilderpeople", imdbId: "tt4698684", format: "Blu-ray", durationMinutes: 101 },
  },
  {
    username: "seed-otto",
    realname: "Otto Mäkinen",
    raffleTickets: 1,
    attendance: "Perjantai ja lauantai, poistuu sunnuntaina aamulla.",
    participatingDays: ["2026-07-03", "2026-07-04"],
    foodParticipation: "Syö kaikkea, ei osallistu sunnuntain ruokailuun.",
    movie: { title: "One Cut of the Dead", imdbId: "tt7914416", format: "Blu-ray", durationMinutes: 96 },
  },
  {
    username: "seed-liisa",
    realname: "Liisa Hämäläinen",
    raffleTickets: 2,
    attendance: "Mukana lauantain pääpäivässä.",
    participatingDays: ["2026-07-04"],
    foodParticipation: "Kasvis, vain lauantain yhteisruokailu.",
    movie: { title: "The Fall", imdbId: "tt0460791", format: "DVD", durationMinutes: 117 },
  },
  {
    username: "seed-pekka",
    realname: "Pekka Salonen",
    raffleTickets: 2,
    attendance: "Koko viikonloppu, tuo projektorin varakaapelit.",
    participatingDays: ["2026-07-03", "2026-07-04", "2026-07-05"],
    foodParticipation: "Ei rajoitteita.",
    movie: { title: "Kiki's Delivery Service", imdbId: "tt0097814", format: "Blu-ray", durationMinutes: 103 },
  },
];

const presentedMovies = [
  {
    movieOwner: "seed-mikko",
    presentedOrder: 1,
    presentedAt: "2026-07-03T18:30:00.000Z",
    endedAt: "2026-07-03T20:10:00.000Z",
    status: PresentedMovieStatus.ENDED,
  },
  {
    movieOwner: "seed-sara",
    presentedOrder: 2,
    presentedAt: "2026-07-03T20:35:00.000Z",
    endedAt: "2026-07-03T22:30:00.000Z",
    status: PresentedMovieStatus.ENDED,
  },
  {
    movieOwner: "seed-jussi",
    presentedOrder: 3,
    presentedAt: "2026-07-04T14:00:00.000Z",
    endedAt: "2026-07-04T15:35:00.000Z",
    status: PresentedMovieStatus.ENDED,
  },
  {
    movieOwner: "seed-emma",
    presentedOrder: 4,
    presentedAt: "2026-07-04T16:05:00.000Z",
    endedAt: "2026-07-04T17:50:00.000Z",
    status: PresentedMovieStatus.ENDED,
  },
  {
    movieOwner: "seed-aino",
    presentedOrder: 5,
    presentedAt: "2026-07-04T19:00:00.000Z",
    endedAt: null,
    status: PresentedMovieStatus.VIEWING,
  },
] as const;

const ratings: RatingSeed[] = [
  { rater: "seed-aino", movieOwner: "seed-mikko", bestMovieRating: 4.25, bestAtmosphereRating: 4.0 },
  { rater: "seed-sara", movieOwner: "seed-mikko", bestMovieRating: 4.5, bestAtmosphereRating: 4.25 },
  { rater: "seed-jussi", movieOwner: "seed-mikko", bestMovieRating: 3.75, bestAtmosphereRating: 4.0 },
  { rater: "seed-emma", movieOwner: "seed-mikko", bestMovieRating: 4.0, bestAtmosphereRating: 4.5 },
  { rater: "seed-liisa", movieOwner: "seed-mikko", bestMovieRating: 3.5, bestAtmosphereRating: 3.75 },
  { rater: "seed-pekka", movieOwner: "seed-mikko", bestMovieRating: null, bestAtmosphereRating: null, refrained: true },

  { rater: "seed-aino", movieOwner: "seed-sara", bestMovieRating: 4.75, bestAtmosphereRating: 4.5 },
  { rater: "seed-mikko", movieOwner: "seed-sara", bestMovieRating: 4.25, bestAtmosphereRating: 4.0 },
  { rater: "seed-jussi", movieOwner: "seed-sara", bestMovieRating: 4.0, bestAtmosphereRating: 4.25 },
  { rater: "seed-emma", movieOwner: "seed-sara", bestMovieRating: 5.0, bestAtmosphereRating: 4.75 },
  { rater: "seed-otto", movieOwner: "seed-sara", bestMovieRating: 3.75, bestAtmosphereRating: 4.25 },
  { rater: "seed-pekka", movieOwner: "seed-sara", bestMovieRating: 4.5, bestAtmosphereRating: 4.25 },

  { rater: "seed-aino", movieOwner: "seed-jussi", bestMovieRating: 3.75, bestAtmosphereRating: 4.5 },
  { rater: "seed-mikko", movieOwner: "seed-jussi", bestMovieRating: 4.0, bestAtmosphereRating: 4.75 },
  { rater: "seed-sara", movieOwner: "seed-jussi", bestMovieRating: 3.5, bestAtmosphereRating: 4.0 },
  { rater: "seed-emma", movieOwner: "seed-jussi", bestMovieRating: 4.25, bestAtmosphereRating: 4.5 },
  { rater: "seed-liisa", movieOwner: "seed-jussi", bestMovieRating: null, bestAtmosphereRating: null, refrained: true },
  { rater: "seed-pekka", movieOwner: "seed-jussi", bestMovieRating: 3.75, bestAtmosphereRating: 4.25 },

  { rater: "seed-aino", movieOwner: "seed-emma", bestMovieRating: 4.5, bestAtmosphereRating: 4.75 },
  { rater: "seed-mikko", movieOwner: "seed-emma", bestMovieRating: 4.25, bestAtmosphereRating: 4.5 },
  { rater: "seed-sara", movieOwner: "seed-emma", bestMovieRating: 4.75, bestAtmosphereRating: 4.75 },
  { rater: "seed-jussi", movieOwner: "seed-emma", bestMovieRating: 4.0, bestAtmosphereRating: 4.25 },
  { rater: "seed-otto", movieOwner: "seed-emma", bestMovieRating: 4.25, bestAtmosphereRating: 4.5 },
  { rater: "seed-liisa", movieOwner: "seed-emma", bestMovieRating: 4.5, bestAtmosphereRating: 4.75 },
];

function assertFound<T>(value: T | undefined, label: string): T {
  if (!value) throw new Error(`Missing seeded ${label}`);
  return value;
}

async function makeUniqueRealname(executor: DbExecutor, realname: string, username: string, existingUserId?: number): Promise<string> {
  const conflict = await executor
    .selectFrom(userTable)
    .select([userCols.id, userCols.username])
    .where(userCols.realname, "=", realname)
    .executeTakeFirst();

  if (!conflict || conflict.id === existingUserId) return realname;
  return `${realname} (${username})`;
}

async function ensureParticipant(executor: DbExecutor, participant: ParticipantSeed): Promise<number> {
  const existing = await executor
    .selectFrom(userTable)
    .select([userCols.id])
    .where(userCols.username, "=", participant.username)
    .executeTakeFirst();

  const salt = makeSalt();
  const passwordHash = hashPassword(testPassword, salt);
  const realname = await makeUniqueRealname(executor, participant.realname, participant.username, existing?.id);

  if (existing) {
    await executor
      .updateTable(userTable)
      .set({
        [userCols.realname]: realname,
        [userCols.passwordSalt]: salt,
        [userCols.passwordHash]: passwordHash,
        [userCols.signInToken]: null,
        [userCols.role]: Role.USER,
        [userCols.raffleTickets]: participant.raffleTickets,
      })
      .where(userCols.id, "=", existing.id)
      .execute();

    return existing.id;
  }

  const inserted = await executor
    .insertInto(userTable)
    .values({
      [userCols.realname]: realname,
      [userCols.username]: participant.username,
      [userCols.passwordSalt]: salt,
      [userCols.passwordHash]: passwordHash,
      [userCols.signInToken]: null,
      [userCols.role]: Role.USER,
      [userCols.raffleTickets]: participant.raffleTickets,
    })
    .returning(userCols.id)
    .executeTakeFirst();

  return assertFound(inserted, `user ${participant.username}`).id;
}

async function ensureActiveEvent(executor: DbExecutor): Promise<number> {
  await executor
    .updateTable(eventTable)
    .set({ [eventColumns.active]: 0 })
    .where(eventColumns.active, "=", 1)
    .execute();

  const existing = await executor
    .selectFrom(eventTable)
    .select(eventColumns.id)
    .where(eventColumns.name, "=", eventName)
    .executeTakeFirst();

  if (existing) {
    await executor
      .updateTable(eventTable)
      .set({
        [eventColumns.description]: eventDescription,
        [eventColumns.startDate]: eventStartDate,
        [eventColumns.endDate]: eventEndDate,
        [eventColumns.active]: 1,
      })
      .where(eventColumns.id, "=", existing.id)
      .execute();

    return existing.id;
  }

  const inserted = await executor
    .insertInto(eventTable)
    .values({
      [eventColumns.name]: eventName,
      [eventColumns.description]: eventDescription,
      [eventColumns.startDate]: eventStartDate,
      [eventColumns.endDate]: eventEndDate,
      [eventColumns.active]: 1,
    })
    .returning(eventColumns.id)
    .executeTakeFirst();

  return assertFound(inserted, "active event").id;
}

async function ensureAttendant(executor: DbExecutor, eventId: number, userId: number, participant: ParticipantSeed): Promise<number> {
  const existing = await executor
    .selectFrom(eventAttendantTable)
    .select(eventAttendantColumns.id)
    .where(eventAttendantColumns.eventId, "=", eventId)
    .where(eventAttendantColumns.userId, "=", userId)
    .orderBy(eventAttendantColumns.id, "asc")
    .executeTakeFirst();

  const values = {
    [eventAttendantColumns.eventId]: eventId,
    [eventAttendantColumns.userId]: userId,
    [eventAttendantColumns.attendance]: participant.attendance,
    [eventAttendantColumns.participatingDays]: JSON.stringify(participant.participatingDays),
    [eventAttendantColumns.foodParticipation]: participant.foodParticipation,
  };

  if (existing) {
    await executor
      .updateTable(eventAttendantTable)
      .set(values)
      .where(eventAttendantColumns.id, "=", existing.id)
      .execute();

    return existing.id;
  }

  const inserted = await executor
    .insertInto(eventAttendantTable)
    .values(values)
    .returning(eventAttendantColumns.id)
    .executeTakeFirst();

  return assertFound(inserted, `attendant ${participant.username}`).id;
}

async function ensureMovieSubmission(executor: DbExecutor, eventId: number, userId: number, participant: ParticipantSeed): Promise<number> {
  const existing = await executor
    .selectFrom(movieSubmissionTable)
    .select(movieSubmissionColumns.id)
    .where(movieSubmissionColumns.eventId, "=", eventId)
    .where(movieSubmissionColumns.userId, "=", userId)
    .executeTakeFirst();

  const values = {
    [movieSubmissionColumns.eventId]: eventId,
    [movieSubmissionColumns.userId]: userId,
    [movieSubmissionColumns.title]: participant.movie.title,
    [movieSubmissionColumns.imdbId]: participant.movie.imdbId,
    [movieSubmissionColumns.format]: participant.movie.format,
    [movieSubmissionColumns.durationMinutes]: participant.movie.durationMinutes,
  };

  if (existing) {
    await executor
      .updateTable(movieSubmissionTable)
      .set(values)
      .where(movieSubmissionColumns.id, "=", existing.id)
      .execute();

    return existing.id;
  }

  const inserted = await executor
    .insertInto(movieSubmissionTable)
    .values(values)
    .returning(movieSubmissionColumns.id)
    .executeTakeFirst();

  return assertFound(inserted, `movie submission ${participant.username}`).id;
}

async function ensurePresentedMovie(
  executor: DbExecutor,
  eventId: number,
  movieSubmissionId: number,
  presentedMovie: (typeof presentedMovies)[number],
): Promise<number> {
  const existing = await executor
    .selectFrom(presentedMovieTable)
    .select(presentedMovieColumns.id)
    .where(presentedMovieColumns.eventId, "=", eventId)
    .where(presentedMovieColumns.movieSubmissionId, "=", movieSubmissionId)
    .executeTakeFirst();

  const values = {
    [presentedMovieColumns.eventId]: eventId,
    [presentedMovieColumns.movieSubmissionId]: movieSubmissionId,
    [presentedMovieColumns.presentedOrder]: presentedMovie.presentedOrder,
    [presentedMovieColumns.presentedAt]: presentedMovie.presentedAt,
    [presentedMovieColumns.endedAt]: presentedMovie.endedAt,
    [presentedMovieColumns.status]: presentedMovie.status,
  };

  if (existing) {
    await executor
      .updateTable(presentedMovieTable)
      .set(values)
      .where(presentedMovieColumns.id, "=", existing.id)
      .execute();

    return existing.id;
  }

  const inserted = await executor
    .insertInto(presentedMovieTable)
    .values(values)
    .returning(presentedMovieColumns.id)
    .executeTakeFirst();

  return assertFound(inserted, `presented movie ${presentedMovie.movieOwner}`).id;
}

async function ensureRating(
  executor: DbExecutor,
  eventAttendantId: number,
  presentedMovieId: number,
  rating: RatingSeed,
): Promise<void> {
  const existing = await executor
    .selectFrom(movieRatingTable)
    .select(movieRatingColumns.id)
    .where(movieRatingColumns.eventAttendantId, "=", eventAttendantId)
    .where(movieRatingColumns.presentedMovieId, "=", presentedMovieId)
    .executeTakeFirst();

  const now = new Date().toISOString();
  const values = {
    [movieRatingColumns.bestMovieRating]: rating.refrained ? null : rating.bestMovieRating,
    [movieRatingColumns.bestAtmosphereRating]: rating.refrained ? null : rating.bestAtmosphereRating,
    [movieRatingColumns.refrained]: rating.refrained ? 1 as const : 0 as const,
    [movieRatingColumns.updatedAt]: now,
  };

  if (existing) {
    await executor
      .updateTable(movieRatingTable)
      .set(values)
      .where(movieRatingColumns.id, "=", existing.id)
      .execute();
    return;
  }

  await executor
    .insertInto(movieRatingTable)
    .values({
      [movieRatingColumns.eventAttendantId]: eventAttendantId,
      [movieRatingColumns.presentedMovieId]: presentedMovieId,
      [movieRatingColumns.bestMovieRating]: rating.refrained ? null : rating.bestMovieRating,
      [movieRatingColumns.bestAtmosphereRating]: rating.refrained ? null : rating.bestAtmosphereRating,
      [movieRatingColumns.refrained]: rating.refrained ? 1 : 0,
      [movieRatingColumns.createdAt]: now,
      [movieRatingColumns.updatedAt]: now,
    })
    .execute();
}

async function seed(): Promise<void> {
  const result = await db.transaction().execute(async (trx) => {
    const eventId = await ensureActiveEvent(trx);
    const userIdsByUsername = new Map<string, number>();
    const attendantIdsByUsername = new Map<string, number>();
    const submissionIdsByUsername = new Map<string, number>();
    const presentedMovieIdsByOwner = new Map<string, number>();

    for (const participant of participants) {
      const userId = await ensureParticipant(trx, participant);
      userIdsByUsername.set(participant.username, userId);
    }

    for (const participant of participants) {
      const userId = assertFound(userIdsByUsername.get(participant.username), `user id ${participant.username}`);
      attendantIdsByUsername.set(participant.username, await ensureAttendant(trx, eventId, userId, participant));
      submissionIdsByUsername.set(participant.username, await ensureMovieSubmission(trx, eventId, userId, participant));
    }

    for (const presentedMovie of presentedMovies) {
      const submissionId = assertFound(
        submissionIdsByUsername.get(presentedMovie.movieOwner),
        `submission id ${presentedMovie.movieOwner}`,
      );
      presentedMovieIdsByOwner.set(
        presentedMovie.movieOwner,
        await ensurePresentedMovie(trx, eventId, submissionId, presentedMovie),
      );
    }

    for (const rating of ratings) {
      const eventAttendantId = assertFound(attendantIdsByUsername.get(rating.rater), `attendant ${rating.rater}`);
      const presentedMovieId = assertFound(presentedMovieIdsByOwner.get(rating.movieOwner), `presented movie ${rating.movieOwner}`);
      await ensureRating(trx, eventAttendantId, presentedMovieId, rating);
    }

    return {
      eventId,
      participantCount: participants.length,
      movieSubmissionCount: participants.length,
      presentedMovieCount: presentedMovies.length,
      ratingCount: ratings.length,
    };
  });

  console.log("✅ Test data seeded");
  console.log(`   Active event: ${eventName} (id=${result.eventId})`);
  console.log(`   Participants: ${result.participantCount}`);
  console.log(`   Movie submissions: ${result.movieSubmissionCount}`);
  console.log(`   Presented movies: ${result.presentedMovieCount}`);
  console.log(`   Ratings: ${result.ratingCount}`);
  console.log(`   Seed user password: ${testPassword}`);
  console.log("   Example login: seed-aino / " + testPassword);
}

try {
  await seed();
} finally {
  await db.destroy();
}
