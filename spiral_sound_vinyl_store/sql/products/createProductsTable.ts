import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "node:path";

export const DATABASE_NAME = "database.db";
export const TABLE_NAME = "products";

async function createTable() {
  const db = await open({
    filename: path.join(DATABASE_NAME),
    driver: sqlite3.Database,
  });

  await db.exec(`
            CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (
                  id INTEGER PRIMARY KEY AUTOINCREMENT,
                  title TEXT NOT NULL,
                  artist TEXT NOT NULL, 
                  price REAL NOT NULL,
                  image TEXT NOT NULL,
                  year INTEGER,
                  genre TEXT,
                  stock INTEGER
            )`);

  await db.close();
  console.log(
    `Table "${TABLE_NAME}" was created successfully in "${DATABASE_NAME}"`,
  );
}

createTable();
