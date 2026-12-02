import express from "express";
import cors from "cors";
import router from "../routes/api.js";

const app = express();

app.use(cors({
  origin: ["http://localhost:5173", "https://fit-balancer.vercel.app"],
}));
app.use(express.json());
app.use("/api", router);

export default app;