import { Request, Response, NextFunction } from "express";
import { getDBConnection } from "../db/db";

type ProductQueries = {
  genre?: string;
  search?: string;
};

export const getProducts = async (
  request: Request<{}, {}, {}, ProductQueries>,
  response: Response,
  next: NextFunction,
) => {
  try {
    const { genre, search } = request.query;

    const db = await getDBConnection();
    const getAll = "SELECT * FROM products";
    const getByGenre = "SELECT * FROM products WHERE genre = ?";
    // Scope
    const getBySearch = `SELECT * FROM products 
        WHERE title LIKE ? COLLATE NOCASE 
        OR artist LIKE ? COLLATE NOCASE
        OR genre LIKE ? COLLATE NOCASE`;

    let products: string[] | undefined;

    if (genre) products = await db.all(getByGenre, [genre]);

    if (search) {
      const searchParam = `%${search}%`;
      products = await db.all(getBySearch, [
        searchParam,
        searchParam,
        searchParam,
      ]);
    }

    if (!genre && !search) products = await db.all(getAll);

    if (products === undefined)
      throw new Error("Failed to fetch data from database");

    return response.status(200).json(products);
  } catch (error) {
    next(error);
  }
};

export const getGenres = async (
  _request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const db = await getDBConnection();
    // let genres = await db.all("SELECT (genre) FROM products")
    const genres = await db.all("SELECT DISTINCT genre FROM products");
    if (genres === undefined)
      throw new Error("Failed to fetch data from database");
    // genres = Array.from(new Set(genres.map(g => g.genre))) // as you are using DISTINCT in the SQL Query - you won't need to use the "Set"
    return response.status(200).json(genres.map((g) => g.genre));
  } catch (error) {
    next(error);
  }
};
