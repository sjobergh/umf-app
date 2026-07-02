import {
  ColumnType,
  Generated,
  Insertable,
  Selectable,
  Updateable,
} from "kysely";

import {
  userTable,
  userCols,
  refreshTokenTable,
  refreshTokenColumns,
  eventTable,
  eventColumns,
  eventAttendantTable,
  eventAttendantColumns,
  movieSubmissionTable,
  movieSubmissionColumns,
  foodMenuTable,
  foodMenuColumns,
  presentedMovieTable,
  presentedMovieColumns,
  movieRatingTable,
  movieRatingColumns,
  pushSubscriptionTable,
  pushSubscriptionColumns,
  raffleSessionTable,
  raffleSessionColumns,
} from "./schema.js";

export interface Database {
  [userTable]: UserTable;
  [refreshTokenTable]: RefreshTokenTable;
  [eventTable]: EventTable;
  [eventAttendantTable]: EventAttendantTable;
  [movieSubmissionTable]: MovieSubmissionTable;
  [foodMenuTable]: FoodMenuTable;
  [presentedMovieTable]: PresentedMovieTable;
  [movieRatingTable]: MovieRatingTable;
  [pushSubscriptionTable]: PushSubscriptionTable;
  [raffleSessionTable]: RaffleSessionTable;
}

export interface UserTable {
  [userCols.id]: Generated<number>;
  [userCols.realname]: string;
  [userCols.username]: string;
  [userCols.passwordHash]: string;
  [userCols.passwordSalt]: string;
  [userCols.signInToken]: string | null;
  [userCols.role]: string;
  [userCols.raffleTickets]: ColumnType<number, number | undefined, number>;
}

export type User = Selectable<UserTable>;
export type NewUser = Insertable<UserTable>;
export type UserUpdate = Updateable<UserTable>;

export interface RefreshTokenTable {
  [refreshTokenColumns.id]: Generated<number>;
  [refreshTokenColumns.userId]: number;
  [refreshTokenColumns.refreshToken]: string;
  [refreshTokenColumns.expiresAt]: ColumnType<Date, string, string>;
}

export type RefreshToken = Selectable<RefreshTokenTable>;
export type NewRefreshToken = Insertable<RefreshTokenTable>;

export interface EventTable {
  [eventColumns.id]: Generated<number>;
  [eventColumns.name]: string;
  [eventColumns.description]: string | null;
  [eventColumns.startDate]: ColumnType<Date, string, string>;
  [eventColumns.endDate]: ColumnType<Date, string, string>;
  [eventColumns.active]: ColumnType<0 | 1, 0 | 1, 0 | 1>;
  [eventColumns.ongoing]: ColumnType<0 | 1, 0 | 1 | undefined, 0 | 1>;
}

export type Event = Selectable<EventTable>;
export type NewEvent = Insertable<EventTable>;
export type UpdateEvent = Updateable<EventTable>;

export interface EventAttendantTable {
  [eventAttendantColumns.id]: Generated<number>;
  [eventAttendantColumns.eventId]: number;
  [eventAttendantColumns.userId]: number;
  [eventAttendantColumns.attendance]: string | null;
  [eventAttendantColumns.participatingDays]: string;
  [eventAttendantColumns.foodParticipation]: string | null;
}

export type EventAttendant = Selectable<EventAttendantTable>;
export type NewEventAttendant = Insertable<EventAttendantTable>;
export type UpdateEventAttendant = Updateable<EventAttendantTable>;

export interface MovieSubmissionTable {
  [movieSubmissionColumns.id]: Generated<number>;
  [movieSubmissionColumns.eventId]: number;
  [movieSubmissionColumns.userId]: number;
  [movieSubmissionColumns.title]: string;
  [movieSubmissionColumns.imdbId]: string | null;
  [movieSubmissionColumns.format]: string | null;
  [movieSubmissionColumns.durationMinutes]: ColumnType<number | null, number | null | undefined, number | null>;
  [movieSubmissionColumns.thumbnailPath]: ColumnType<string | null, string | null | undefined, string | null>;
  [movieSubmissionColumns.thumbnailMimeType]: ColumnType<string | null, string | null | undefined, string | null>;
  [movieSubmissionColumns.thumbnailSizeBytes]: ColumnType<number | null, number | null | undefined, number | null>;
  [movieSubmissionColumns.thumbnailSource]: ColumnType<string | null, string | null | undefined, string | null>;
  [movieSubmissionColumns.thumbnailUpdatedAt]: ColumnType<Date | null, string | null | undefined, string | null>;
}

export type MovieSubmission = Selectable<MovieSubmissionTable>;
export type NewMovieSubmission = Insertable<MovieSubmissionTable>;
export type UpdateMovieSubmission = Updateable<MovieSubmissionTable>;

export interface FoodMenuTable {
  [foodMenuColumns.id]: Generated<number>;
  [foodMenuColumns.eventId]: number;
  [foodMenuColumns.date]: string;
  [foodMenuColumns.mealType]: string;
  [foodMenuColumns.title]: string;
  [foodMenuColumns.description]: string | null;
  [foodMenuColumns.active]: ColumnType<0 | 1, 0 | 1 | undefined, 0 | 1>;
  [foodMenuColumns.createdAt]: ColumnType<Date, string | undefined, string>;
  [foodMenuColumns.updatedAt]: ColumnType<Date, string | undefined, string>;
}

export type FoodMenu = Selectable<FoodMenuTable>;
export type NewFoodMenu = Insertable<FoodMenuTable>;
export type UpdateFoodMenu = Updateable<FoodMenuTable>;

export interface PresentedMovieTable {
  [presentedMovieColumns.id]: Generated<number>;
  [presentedMovieColumns.eventId]: number;
  [presentedMovieColumns.movieSubmissionId]: number;
  [presentedMovieColumns.presentedOrder]: number;
  [presentedMovieColumns.presentedAt]: ColumnType<Date, string, string>;
  [presentedMovieColumns.endedAt]: ColumnType<Date | null, string | null | undefined, string | null>;
  [presentedMovieColumns.status]: string;
}

export type PresentedMovie = Selectable<PresentedMovieTable>;
export type NewPresentedMovie = Insertable<PresentedMovieTable>;
export type UpdatePresentedMovie = Updateable<PresentedMovieTable>;

export interface MovieRatingTable {
  [movieRatingColumns.id]: Generated<number>;
  [movieRatingColumns.eventAttendantId]: number;
  [movieRatingColumns.presentedMovieId]: number;
  [movieRatingColumns.bestMovieRating]: number | null;
  [movieRatingColumns.bestAtmosphereRating]: number | null;
  [movieRatingColumns.refrained]: ColumnType<0 | 1, 0 | 1, 0 | 1>;
  [movieRatingColumns.createdAt]: ColumnType<Date, string | undefined, string>;
  [movieRatingColumns.updatedAt]: ColumnType<Date, string | undefined, string>;
}

export type MovieRating = Selectable<MovieRatingTable>;
export type NewMovieRating = Insertable<MovieRatingTable>;
export type UpdateMovieRating = Updateable<MovieRatingTable>;

export interface PushSubscriptionTable {
  [pushSubscriptionColumns.id]: Generated<number>;
  [pushSubscriptionColumns.userId]: number;
  [pushSubscriptionColumns.endpoint]: string;
  [pushSubscriptionColumns.p256dh]: string;
  [pushSubscriptionColumns.auth]: string;
  [pushSubscriptionColumns.userAgent]: string | null;
  [pushSubscriptionColumns.createdAt]: ColumnType<Date, string | undefined, string>;
  [pushSubscriptionColumns.updatedAt]: ColumnType<Date, string | undefined, string>;
  [pushSubscriptionColumns.lastUsedAt]: ColumnType<Date | null, string | null | undefined, string | null>;
  [pushSubscriptionColumns.disabledAt]: ColumnType<Date | null, string | null | undefined, string | null>;
}

export type PushSubscription = Selectable<PushSubscriptionTable>;
export type NewPushSubscription = Insertable<PushSubscriptionTable>;
export type UpdatePushSubscription = Updateable<PushSubscriptionTable>;

export interface RaffleSessionTable {
  [raffleSessionColumns.id]: string;
  [raffleSessionColumns.eventId]: number;
  [raffleSessionColumns.status]: string;
  [raffleSessionColumns.startedAt]: ColumnType<Date, string, string>;
  [raffleSessionColumns.revealAt]: ColumnType<Date, string, string>;
  [raffleSessionColumns.durationMs]: number;
  [raffleSessionColumns.candidatesJson]: string;
  [raffleSessionColumns.winnerMovieSubmissionId]: number;
  [raffleSessionColumns.finalRotationDeg]: number;
  [raffleSessionColumns.presentedMovieId]: number | null;
  [raffleSessionColumns.createdAt]: ColumnType<Date, string | undefined, string>;
  [raffleSessionColumns.updatedAt]: ColumnType<Date, string | undefined, string>;
}

export type RaffleSession = Selectable<RaffleSessionTable>;
export type NewRaffleSession = Insertable<RaffleSessionTable>;
export type UpdateRaffleSession = Updateable<RaffleSessionTable>;
