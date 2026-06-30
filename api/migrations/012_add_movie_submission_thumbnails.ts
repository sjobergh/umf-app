import { Kysely } from "kysely";
import {
  movieSubmissionColumns,
  movieSubmissionTable,
} from "../src/db/schema.js";

export async function up(db: Kysely<any>): Promise<void> {
  await db.schema
    .alterTable(movieSubmissionTable)
    .addColumn(movieSubmissionColumns.thumbnailPath, "text")
    .execute();

  await db.schema
    .alterTable(movieSubmissionTable)
    .addColumn(movieSubmissionColumns.thumbnailMimeType, "text")
    .execute();

  await db.schema
    .alterTable(movieSubmissionTable)
    .addColumn(movieSubmissionColumns.thumbnailSizeBytes, "integer")
    .execute();

  await db.schema
    .alterTable(movieSubmissionTable)
    .addColumn(movieSubmissionColumns.thumbnailSource, "text")
    .execute();

  await db.schema
    .alterTable(movieSubmissionTable)
    .addColumn(movieSubmissionColumns.thumbnailUpdatedAt, "text")
    .execute();
}

export async function down(db: Kysely<any>): Promise<void> {
  await db.schema.alterTable(movieSubmissionTable).dropColumn(movieSubmissionColumns.thumbnailUpdatedAt).execute();
  await db.schema.alterTable(movieSubmissionTable).dropColumn(movieSubmissionColumns.thumbnailSource).execute();
  await db.schema.alterTable(movieSubmissionTable).dropColumn(movieSubmissionColumns.thumbnailSizeBytes).execute();
  await db.schema.alterTable(movieSubmissionTable).dropColumn(movieSubmissionColumns.thumbnailMimeType).execute();
  await db.schema.alterTable(movieSubmissionTable).dropColumn(movieSubmissionColumns.thumbnailPath).execute();
}
