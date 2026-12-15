
import express from "express";

import {
  createProduct,
  getAllProducts,
  getProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

import {
  verifyToken,
  isAdmin,
} from "../middlewares/authMiddleware.js";

const route = express.Router();

// CREATE
route.post("/product", verifyToken, isAdmin, createProduct);

// GET ALL
route.get("/product", getAllProducts);

// GET BY ID
route.get("/product/:id", getProduct);

// UPDATE
route.put("/product/:id", verifyToken, isAdmin, updateProduct);

// DELETE
route.delete("/product/:id", verifyToken, isAdmin, deleteProduct);

export default route;
