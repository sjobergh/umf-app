
import { Migrator, FileMigrationProvider } from 'kysely/migration'
import { promises as fs } from 'fs'
import path from 'path'

import { db } from '../src/db/db.js'

async function migrateToLatest() {
  const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({
      fs,
      path,
      migrationFolder: path.resolve("migrations"),
    }),
  })

  const { error, results } = await migrator.migrateToLatest()

  results?.forEach(it => {
    if (it.status === 'Success') {
      console.log(`✅ ${it.migrationName}`)
    } else if (it.status === 'Error') {
      console.error(`❌ ${it.migrationName}`)
    }
  })

  if (error) {
    console.error('Migration failed:', error)
    process.exit(1)
  }

  await db.destroy()
}

migrateToLatest()

