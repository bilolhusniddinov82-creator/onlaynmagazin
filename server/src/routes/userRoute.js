import { Router } from "express";
import { Signup } from "../auth/Signup.js";
import { Login } from "../auth/Login.js";
import {
  getAllUsers,
  getUser,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";

const route = Router();

route.post("/signup", Signup);
route.post("/login", Login);

route.get("/users", getAllUsers);
route.get("/users/:id", getUser);
route.put("/users/:id", updateUser);
route.delete("/users/:id", deleteUser);

export default route;