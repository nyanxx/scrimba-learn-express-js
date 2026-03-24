import { Request, Response, NextFunction } from "express";
import { getDBConnection } from "../db/db";
import { ValidationError } from "../errors/errors";
import { RequestWithUserId } from "../middlewares/getUserFromSessionCookie";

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
      artist: string;
    };
    /**
     * Here i am sending the product_id as cartItemId (p.id AS cartItemId) and as a result
     * the trash button on products in cart page have the data-id="product_id"
     * instead of the primary key of cart_items table
     *
     * Also because of that in deleteItem() of DELETE /api/cart/:itemId
     * We are receiving the product_id as itemId and the whole logic changes because of that but the outcome doesn't
     * and we would have used "DELETE FROM cart_items WHERE user_id = ? AND id = ?"
     */
    const items: ProductItem[] = await db.all(
      "SELECT p.title, p.id AS cartItemId, p.price, p.artist, c.quantity FROM cart_items c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?",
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
  request: Request<{ itemId?: number | string }>,
  response: Response,
  next: NextFunction,
) => {
  try {
    const userId = (request as RequestWithUserId).userId;
    // Here the item_id we are receiving is actually the product_id and not the id of item from the cart_items table
    let { itemId } = request.params;
    if (!itemId) throw new ValidationError("Invalid itemId", 400);
    itemId = parseInt(itemId as string, 10);
    if (typeof itemId !== "number")
      throw new ValidationError("Invalid itemId", 400);

    const db = await getDBConnection();
    const result = await db.run(
      "DELETE FROM cart_items WHERE user_id = ? AND product_id = ?;",
      [userId, itemId],
    );
    if (result.changes === 0)
      return response
        .status(404)
        .json({ message: `item with id:${itemId} doesn't exist` }); // or another approach can be first check if the item exist then only perform the delete query
    return response.status(204).send();
  } catch (error) {
    next(error);
  }
};

type CartRequestBody = {
  productId?: string | number;
};
export const addToCart = async (
  request: Request<{}, {}, CartRequestBody>,
  response: Response,
  next: NextFunction,
) => {
  try {
    const userId = (request as RequestWithUserId).userId;
    if (!request.body) throw new Error("no request body");
    let productId = request.body.productId;
    if (!productId)
      throw new ValidationError(
        "Invalid product id: product id cannot be undefined ",
        400,
      );
    productId = parseInt(productId as string, 10);
    if (typeof productId !== "number")
      throw new ValidationError("Invalid product id: Must be number ", 400);

    const db = await getDBConnection();
    // Check if the user already have the product / item in the cart.
    const cartItemId = await db.get(
      "SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?",
      [userId, productId],
    );

    if (cartItemId === undefined) {
      // User don't have the product / item so adding it
      await db.run(
        "INSERT INTO cart_items (user_id, product_id) VALUES (?, ?) ",
        [userId, productId],
      );
      return response.status(201).json({ message: "Product added to cart" });
    }

    // User already have the product / item so update it's quantity by 1
    // await db.run(
    //   "UPDATE cart_items SET quantity = quantity + ? WHERE user_id = ? AND product_id = ?",
    //   [1, userId, productId],
    // );
    // The above one is also valid
    await db.run("UPDATE cart_items SET quantity = quantity + 1 WHERE id = ?", [
      cartItemId.id,
    ]);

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
    const userId = (request as RequestWithUserId).userId;

    // user exist so now delete all his cart stuff
    const db = await getDBConnection();
    await db.run("DELETE FROM cart_items WHERE user_id = ?", [userId]);
    return response.status(204).send();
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
