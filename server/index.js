import "dotenv/config.js";
import mongoose from "mongoose";
import app from "./app.js";

const port = process.env.PORT || 3000;

await mongoose.connect(process.env.MONGODB_URI);
app.listen(port, () => {
  console.log(`API server running on port ${port}`);
});