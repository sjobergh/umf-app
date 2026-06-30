import { describe, expect, it } from "vitest";
import { loginRequestSchema, loginResponseSchema } from "../src/auth/login.schema";
import { eventOutputSchema } from "../src/events/event.schema";
import { movieSubmissionInputSchema } from "../src/events/movieSubmission.schema";
import { Role } from "../src/users/user.types";
import {
  createMockEvent,
  createMockMovieSubmission,
  createMockRegularUser,
} from "../../test/fixtures/mockData";

describe("shared auth schemas", () => {
  it("accepts valid login credentials", () => {
    expect(loginRequestSchema.safeParse({ username: "user", password: "secret" }).success).toBe(true);
  });

  it("rejects an empty login password", () => {
    const result = loginRequestSchema.safeParse({ username: "user", password: "" });

    expect(result.success).toBe(false);
  });

  it("accepts a valid login response", () => {
    const user = createMockRegularUser();

    expect(
      loginResponseSchema.safeParse({
        accessToken: "access-token",
        refreshToken: "refresh-token",
        user: {
          id: user.id,
          username: user.username,
          role: Role.USER,
          raffleTickets: user.raffleTickets,
        },
      }).success,
    ).toBe(true);
  });
});

describe("shared event schemas", () => {
  it("accepts a valid event output", () => {
    expect(eventOutputSchema.safeParse(createMockEvent()).success).toBe(true);
  });

  it("rejects a blank event name", () => {
    expect(eventOutputSchema.safeParse(createMockEvent({ name: "" })).success).toBe(false);
  });
});

describe("shared movie submission schemas", () => {
  it("trims and accepts a valid movie submission input", () => {
    const result = movieSubmissionInputSchema.safeParse({
      title: "  The Matrix  ",
      imdbId: createMockMovieSubmission().imdbId,
      format: " Blu-ray ",
    });

    expect(result.success).toBe(true);
    expect(result.success ? result.data.title : null).toBe("The Matrix");
  });

  it("rejects a missing movie title", () => {
    expect(movieSubmissionInputSchema.safeParse({ title: "" }).success).toBe(false);
  });
});
