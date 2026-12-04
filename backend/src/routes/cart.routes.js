import { Router } from "express";
import {
  addCartItem,
  getCart,
  removeCartItem,
  updateCartItemQuantity,
} from "../controller/cart.controller.js";

const router = Router();

router.get("/", getCart);
router.post("/items", addCartItem);
router.patch("/items/:cartItemId", updateCartItemQuantity);
router.delete("/items/:cartItemId", removeCartItem);

export default router;
