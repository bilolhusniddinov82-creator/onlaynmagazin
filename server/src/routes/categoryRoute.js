import { Router } from "express";
import {
  createCategory,
  deleteCategory,
  getAllCategory,
  getCategory,
  updateCategory,
} from "../controllers/categoryController.js";
import { isAdmin, verifyToken } from "../middlewares/authMiddleware.js";

let route = Router();

route.post("/category", verifyToken, isAdmin, createCategory);
route.get("/category", getAllCategory);
route.get("/category/:id", getCategory);
route.put("/category/:id", verifyToken, isAdmin, updateCategory);
route.delete("/category/:id", verifyToken, isAdmin, deleteCategory);

export default route;
