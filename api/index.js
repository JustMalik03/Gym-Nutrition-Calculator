import mongoose from "mongoose";
import app from "../server/app.js";

let connectionPromise;

export default async function handler(req, res) {
  connectionPromise ??= mongoose.connect(process.env.MONGODB_URI);

  try {
    await connectionPromise;
    return app(req, res);
  } catch (error) {
    connectionPromise = undefined;
    console.error("Database connection failed:", error);
    return res.status(503).json({ error: "Service unavailable" });
  }
}