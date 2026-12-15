import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import user from "../routes/userRoute.js";
import cors from "cors";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import category from "../routes/categoryRoute.js"
import product from "../routes/productRoute.js"

import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);
let app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
  }),
);
app.use(express.json());
dotenv.config();

// let limit = rateLimit({
//   windowMs: 60 * 1000,
//   max: 5,
//   message: {
//     status: 429,
//     error: "Juda ko'p urinishlar sodir bo'ldi",
//   },
// });
app.use(helmet());
// app.use(limit);

app.use("/api/v1", user);
let mongo_url = process.env.MONGODB_URL.replace(
  "<db_password>",
  process.env.MONGODB_PASSWORD,
);


app.use("/api/v1", category)
app.use("/api/v1", product)

mongoose
  .connect(mongo_url)
  .then(() => {
    console.log(`Mongodb ulandi!`);
  })
  .catch((err) => {
    console.log(`Mongo db ulanmadi!: ${err}`);
  });

let PORT = process.env.PORT;

app.listen(PORT, () => {
  console.log(`Create run server ${PORT}`);
});
