import { Request, Response, NextFunction } from "express";
import { getDBConnection } from "../db/db";
import { CustomSession } from "./authControllers";
import { AuthenticationError } from "../errors/errors";
import { RequestWithUserId } from "../middlewares/getUserFromSessionCookie";

const getUserFromSessionCookie = (request: Request): number => {
  const session = request.session as CustomSession;
  const userId = session.userId;
  if (!userId) throw new AuthenticationError("Unauthorized", 401);
  return userId;
};

export const getAll = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const userId = (request as RequestWithUserId).userId;
    const db = await getDBConnection();
    // const items: { product_id: number, quantity: number }[] = await db.all("SELECT product_id, quantity FROM cart_items WHERE user_id = ?", [userId])
    type ProductItem = {
      cartItemId: number;
      title: string;
      price: number;
      quantity: number;
    };
    const items: ProductItem[] = await db.all(
      "SELECT p.title, p.id AS cartItemId, p.price, c.quantity FROM cart_items c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?",
      [userId],
    );

    if (items === undefined)
      return response.status(404).json({ message: "No cart items found!" });
    return response.status(200).json({ items });
  } catch (error) {
    next(error);
  }
};

export const deleteItem = async (
  request: Request<{ itemId?: number }>,
  response: Response,
  next: NextFunction,
) => {
  try {
    const userId = (request as RequestWithUserId).userId;
    // item id is the product_id
    const { itemId } = request.params;
    if (!itemId)
      return response.status(400).json({ message: "No itemid provided" });
    const db = await getDBConnection();
    const result = await db.run(
      "DELETE FROM cart_items WHERE user_id = ? AND product_id = ?;",
      [userId, itemId],
    );
    if (result.changes === 0)
      return response
        .status(404)
        .json({ message: `item with id:${itemId} doesn't exist` }); // or another approach can be first check if the item exist then only perform the delete query
    return response.status(204).json({ message: "item deleted successfully" });
  } catch (error) {
    next(error);
  }
};

type CartRequestBody = {
  productId?: string;
};
export const addToCart = async (
  request: Request<{}, {}, CartRequestBody>,
  response: Response,
  next: NextFunction,
) => {
  try {
    const userId = getUserFromSessionCookie(request);

    if (!request.body) throw new Error("no request body");
    const { productId } = request.body;
    if (!productId) throw new Error("No product id");

    const db = await getDBConnection();
    // check if the productid alreade exist if yes then add the quantity + 1
    const pid = await db.get("SELECT * FROM cart_items WHERE product_id = ?", [
      productId,
    ]);
    if (pid === undefined) {
      await db.run(
        "INSERT INTO cart_items (user_id, product_id) VALUES (?, ?) ",
        [userId, productId],
      );
      return response.status(201).json({ message: "Product added to cart" });
    }

    // so the item already exist then update it's quantity
    await db.run(
      "UPDATE cart_items SET quantity = quantity + ? WHERE product_id = ?",
      [1, productId],
    );
    return response
      .status(200)
      .json({ message: "Product quantity increased by 1" });
  } catch (error) {
    next(error);
  }
};

export const deleteAll = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    // DELETE FROM table_name; // this command will delete everyting
    // we are not litraly deleting all stuff from the db, just for the specific user
    // get the user first from the cookie
    const userId = getUserFromSessionCookie(request);

    // user exist so now delete all his cart stuff
    const db = await getDBConnection();
    await db.run("DELETE FROM cart_items WHERE user_id = ?", [userId]);
    return response.status(204).json({ message: "User cart items cleared" });
  } catch (error) {
    next(error);
  }
};

export const getCount = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const userId = (request as RequestWithUserId).userId;
    const db = await getDBConnection();
    const result: { count: number } | undefined = await db.get(
      "SELECT COUNT(*) AS count FROM cart_items WHERE user_id = ?",
      [userId],
    );
    // if (result === undefined) return response.status(200).json({ totalItems: 0 })
    return response.status(200).json({ totalItems: result?.count || 0 });
  } catch (error) {
    next(error);
  }
};
