
//users
export const userTable = "users";
export const userCols = {
    id: "id",
    realname: "realname",
    username: "username",
    passwordHash: "password_hash",
    passwordSalt: "password_salt",
    signInToken: "sign_in_token",
    role: "role",
    raffleTickets: "raffle_tickets"
} as const;

//users
export const refreshTokenTable = "refresh_tokens";
export const refreshTokenColumns = {
    id: "id",
    userId: "user_id",
    refreshToken: "refresh_token",
    expiresAt: "expires_at",
} as const;

export const eventTable = "events";
export const eventColumns = {
    id: "id",
    name: "name",
    description: "description",
    startDate: "start_date",
    endDate: "end_date",
    active: "active",
    ongoing: "ongoing",
} as const;

export const eventAttendantTable = "event_attendants";
export const eventAttendantColumns = {
    id: "id",
    eventId: "event_id",
    userId: "user_id",
    attendance: "attendance",
    participatingDays: "participating_days",
    foodParticipation: "food_participation",
} as const;

export const movieSubmissionTable = "movie_submissions";
export const movieSubmissionColumns = {
    id: "id",
    eventId: "event_id",
    userId: "user_id",
    title: "title",
    imdbId: "imdb_id",
    format: "format",
    durationMinutes: "duration_minutes",
    thumbnailPath: "thumbnail_path",
    thumbnailMimeType: "thumbnail_mime_type",
    thumbnailSizeBytes: "thumbnail_size_bytes",
    thumbnailSource: "thumbnail_source",
    thumbnailUpdatedAt: "thumbnail_updated_at",
} as const;

export const foodMenuTable = "food_menus";
export const foodMenuColumns = {
    id: "id",
    eventId: "event_id",
    date: "date",
    mealType: "meal_type",
    title: "title",
    description: "description",
    active: "active",
    createdAt: "created_at",
    updatedAt: "updated_at",
} as const;

export const presentedMovieTable = "presented_movies";
export const presentedMovieColumns = {
    id: "id",
    eventId: "event_id",
    movieSubmissionId: "movie_submission_id",
    presentedOrder: "presented_order",
    presentedAt: "presented_at",
    endedAt: "ended_at",
    status: "status",
} as const;

export const movieRatingTable = "movie_ratings";
export const movieRatingColumns = {
    id: "id",
    eventAttendantId: "event_attendant_id",
    presentedMovieId: "presented_movie_id",
    bestMovieRating: "best_movie_rating",
    bestAtmosphereRating: "best_atmosphere_rating",
    refrained: "refrained",
    createdAt: "created_at",
    updatedAt: "updated_at",
} as const;

export const pushSubscriptionTable = "push_subscriptions";
export const pushSubscriptionColumns = {
    id: "id",
    userId: "user_id",
    endpoint: "endpoint",
    p256dh: "p256dh",
    auth: "auth",
    userAgent: "user_agent",
    createdAt: "created_at",
    updatedAt: "updated_at",
    lastUsedAt: "last_used_at",
    disabledAt: "disabled_at",
} as const;

export const raffleSessionTable = "raffle_sessions";
export const raffleSessionColumns = {
    id: "id",
    eventId: "event_id",
    status: "status",
    startedAt: "started_at",
    revealAt: "reveal_at",
    durationMs: "duration_ms",
    candidatesJson: "candidates_json",
    winnerMovieSubmissionId: "winner_movie_submission_id",
    finalRotationDeg: "final_rotation_deg",
    presentedMovieId: "presented_movie_id",
    createdAt: "created_at",
    updatedAt: "updated_at",
} as const;
