import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "node:path";

const createCartItemsTable = async () => {
  const db = await open({
    filename: path.resolve("database.db"),
    driver: sqlite3.Database,
  });

  try {
    await db.exec(`CREATE TABLE IF NOT EXISTS cart_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            product_id INTEGER NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 1,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (product_id) REFERENCES products(id)
            );
        `);
    console.log("cart_items table created");
  } catch (error) {
    console.error("Error while creating cart_items table:", error);
  } finally {
    await db.close();
  }
};

createCartItemsTable();
