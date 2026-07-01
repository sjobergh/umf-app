import { config } from "../src/config.js";
import { existsSync, mkdirSync } from 'fs'
import path from "path";


console.log("Checking if db directory exists.");
const dbPath = path.dirname(config.databasePath);
if (!existsSync(dbPath)) {
  console.log("Creating db directory");
  mkdirSync(dbPath);
}
