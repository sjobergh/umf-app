export type MockRole = "user" | "admin" | "staff";

export const mockPasswords = {
  admin: "admin-pass",
  user: "user-pass",
  otherUser: "other-user-pass",
} as const;

export function createMockUser(overrides: Partial<{
  id: number;
  realname: string;
  username: string;
  role: MockRole;
  raffleTickets: number;
  signInToken: string | null;
}> = {}) {
  const id = overrides.id ?? 1;

  return {
    id,
    realname: overrides.realname ?? `Test User ${id}`,
    username: overrides.username ?? `user${id}`,
    role: overrides.role ?? "user",
    raffleTickets: overrides.raffleTickets ?? 3,
    signInToken: overrides.signInToken ?? null,
  };
}

export function createMockAdminUser(overrides: Parameters<typeof createMockUser>[0] = {}) {
  return createMockUser({
    id: 1,
    realname: "Admin User",
    username: "admin",
    role: "admin",
    raffleTickets: 10,
    ...overrides,
  });
}

export function createMockRegularUser(overrides: Parameters<typeof createMockUser>[0] = {}) {
  return createMockUser({
    id: 2,
    realname: "Regular User",
    username: "user",
    role: "user",
    raffleTickets: 5,
    ...overrides,
  });
}

export function createMockEvent(overrides: Partial<{
  id: number;
  name: string;
  description: string | null;
  startDate: string;
  endDate: string;
  active: boolean;
  ongoing: boolean;
}> = {}) {
  return {
    id: overrides.id ?? 1,
    name: overrides.name ?? "UMF Test Festival 2026",
    description: overrides.description ?? "A seeded event for automated tests.",
    startDate: overrides.startDate ?? "2026-08-07T12:00:00.000Z",
    endDate: overrides.endDate ?? "2026-08-09T20:00:00.000Z",
    active: overrides.active ?? true,
    ongoing: overrides.ongoing ?? false,
  };
}

export function createMockParticipation(overrides: Partial<{
  id: number;
  eventId: number;
  userId: number;
  attendance: string | null;
  participatingDays: string[];
  foodParticipation: string | null;
}> = {}) {
  return {
    id: overrides.id ?? 1,
    eventId: overrides.eventId ?? 1,
    userId: overrides.userId ?? 2,
    attendance: overrides.attendance ?? "Arrives Friday evening",
    participatingDays: overrides.participatingDays ?? ["2026-08-07", "2026-08-08"],
    foodParticipation: overrides.foodParticipation ?? "Vegetarian",
  };
}

export function createMockMovieSubmission(overrides: Partial<{
  id: number;
  eventId: number;
  userId: number;
  title: string;
  imdbId: string | null;
  format: string | null;
  durationMinutes: number | null;
}> = {}) {
  return {
    id: overrides.id ?? 1,
    eventId: overrides.eventId ?? 1,
    userId: overrides.userId ?? 2,
    title: overrides.title ?? "The Matrix",
    imdbId: overrides.imdbId ?? "tt0133093",
    format: overrides.format ?? "Blu-ray",
    durationMinutes: overrides.durationMinutes ?? 136,
  };
}

export function createActiveEventScenario() {
  const admin = createMockAdminUser();
  const user = createMockRegularUser();
  const otherUser = createMockUser({
    id: 3,
    realname: "Other User",
    username: "other",
    role: "user",
    raffleTickets: 1,
  });
  const activeEvent = createMockEvent();
  const pastEvent = createMockEvent({
    id: 2,
    name: "UMF Past Festival 2025",
    startDate: "2025-08-01T12:00:00.000Z",
    endDate: "2025-08-03T20:00:00.000Z",
    active: false,
  });
  const participation = createMockParticipation({
    eventId: activeEvent.id,
    userId: user.id,
  });
  const movieSubmission = createMockMovieSubmission({
    eventId: activeEvent.id,
    userId: user.id,
  });
  const otherMovieSubmission = createMockMovieSubmission({
    id: 2,
    eventId: activeEvent.id,
    userId: otherUser.id,
    title: "Alien",
    imdbId: "tt0078748",
    format: "DVD",
    durationMinutes: 117,
  });

  return {
    admin,
    user,
    otherUser,
    activeEvent,
    pastEvent,
    participation,
    movieSubmission,
    otherMovieSubmission,
  };
}
