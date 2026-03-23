import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "node:path";

export async function getDBConnection() {
  const dbPath = path.resolve("database.db");
  return open({
    // filename: path.join(__dirname, "../../database.db"),
    // filename: path.resolve("database.db"),
    filename: dbPath,
    driver: sqlite3.Database,
  });
}
