import { Kysely, sql } from "kysely";
import {
  movieRatingColumns,
  movieRatingTable,
} from "../src/db/schema.js";

const legacyRatingColumn = "rating";

function ratingCheck(column: string) {
  return sql`${sql.ref(column)} IS NULL OR (${sql.ref(column)} >= 0 AND ${sql.ref(column)} <= 5 AND ${sql.ref(column)} * 4 = CAST(${sql.ref(column)} * 4 AS INTEGER))`;
}

export async function up(db: Kysely<any>): Promise<void> {
  await sql`
    ALTER TABLE ${sql.table(movieRatingTable)}
    RENAME COLUMN ${sql.ref(legacyRatingColumn)} TO ${sql.ref(movieRatingColumns.bestMovieRating)}
  `.execute(db);

  await db.schema
    .alterTable(movieRatingTable)
    .addColumn(movieRatingColumns.bestAtmosphereRating, "real", (col) =>
      col.check(ratingCheck(movieRatingColumns.bestAtmosphereRating)),
    )
    .execute();

  await sql`
    UPDATE ${sql.table(movieRatingTable)}
    SET ${sql.ref(movieRatingColumns.bestAtmosphereRating)} = ${sql.ref(movieRatingColumns.bestMovieRating)}
    WHERE ${sql.ref(movieRatingColumns.refrained)} = 0
  `.execute(db);
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(movieRatingTable)
    .dropColumn(movieRatingColumns.bestAtmosphereRating)
    .execute();

  await sql`
    ALTER TABLE ${sql.table(movieRatingTable)}
    RENAME COLUMN ${sql.ref(movieRatingColumns.bestMovieRating)} TO ${sql.ref(legacyRatingColumn)}
  `.execute(db);
}
