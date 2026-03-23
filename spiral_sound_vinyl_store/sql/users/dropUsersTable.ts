import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "node:path";

async function dropUsersTable() {
  const db = await open({
    filename: path.resolve("database.db"),
    driver: sqlite3.Database,
  });

  await db.exec(`
            DROP TABLE IF EXISTS users;
            `);

  await db.close();
  console.log("table dropped");
}

dropUsersTable();
