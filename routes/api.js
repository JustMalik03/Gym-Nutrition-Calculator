import express from "express";
import { MongoClient } from "mongodb";
import User from "../models/user.js";
import "dotenv/config.js";
import requireAuth from "../middleware/requireAuth.js";
import { upload } from "../middleware/upload.js";
import {
  registerUser,
  loginUser,
  updateProfile,
  updatePassword,
  verifyEmail,
  findUser,
  updateProfileImage,
  updateEmail,
  sendEmail,
} from "../middleware/userController.js";
import { createGymPlan, getGymPlan, getMyGymPlans, togglePinGymPlan, deleteGymPlan } from "../middleware/gymPlanController.js";
import { createNutritionPlan, getNutritionPlan, getMyNutritionPlans, togglePinNutritionPlan, deleteNutritionPlan } from "../middleware/nutritionPlanController.js";
import { getDashboard } from "../middleware/dashboardController.js";
import { createCombinedPlan, getCombinedPlan, getMyCombinedPlans, togglePinCombinedPlan, deleteCombinedPlan } from "../middleware/combinedPlanController.js";
import { requestReset, resetPassword } from "../middleware/authController.js";
import { getBlogPosts, getBlogPost, createBlogPost, updateBlogPost, deleteBlogPost } from "../middleware/blogController.js";

const router = express.Router();

//Test for server status at this url
//The initial await client..... to the response status is AI generated code
router.get("/health", async (req, res) => {
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    await client.db(process.env.MONGODB_DB).command({ ping: 1 });
    res.status(200).json({ status: "ok" });
  } catch (error) {
    console.error("Error occurred while checking server status:", error);
    res.status(500).json({ status: "error" });
  }
});

// Returns the logged-in user's info (used by the frontend to check the token is still valid)
router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select(
      "username email isVerified avatarURL createdAt id bio",
    );
    if (!user)
      return res.status(401).json({ message: "User no longer exists." });

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/find/:userId", findUser);

router.post("/register", registerUser);

router.post("/login", loginUser);

router.post("/verify-email", verifyEmail);

router.post("/profile-upload/:userId", upload.single("avatar"), updateProfileImage);

router.post("/requestReset", requestReset);

router.post("/reset", resetPassword);

router.post("/send-email", sendEmail);

router.put("/update-profile", updateProfile);

router.put("/update-password", updatePassword);

router.put("/update-email", updateEmail);



//STRICT ONLY REQUIRE AUTHENTICATED USERS BELOW THIS LINE

router.post("/gym-plan", requireAuth, createGymPlan);

router.get("/gym-plan/:id", requireAuth, getGymPlan);

router.get("/gym-plan", requireAuth, getMyGymPlans);

router.post("/nutrition-plan", requireAuth, createNutritionPlan);

router.get("/nutrition-plan/:id", requireAuth, getNutritionPlan);

router.get("/nutrition-plan", requireAuth, getMyNutritionPlans);

// Pin a plan to the dashboard (or unpin it if it's already pinned)
router.put("/gym-plan/:id/pin", requireAuth, togglePinGymPlan);

router.put("/nutrition-plan/:id/pin", requireAuth, togglePinNutritionPlan);

// Combined plans (one gym plan + one nutrition plan, adjusted to work together)
router.post("/combined-plan", requireAuth, createCombinedPlan);

router.get("/combined-plan/:id", requireAuth, getCombinedPlan);

router.get("/combined-plan", requireAuth, getMyCombinedPlans);

router.put("/combined-plan/:id/pin", requireAuth, togglePinCombinedPlan);

// delete a plan (only your own - the controllers check that)
router.delete("/gym-plan/:id", requireAuth, deleteGymPlan);

router.delete("/nutrition-plan/:id", requireAuth, deleteNutritionPlan);

router.delete("/combined-plan/:id", requireAuth, deleteCombinedPlan);

// The pinned plans shown on the dashboard
router.get("/dashboard", requireAuth, getDashboard);

// community blogs - any logged-in user can read them, only the author can edit or delete
router.get("/blogs", requireAuth, getBlogPosts);

router.get("/blogs/:id", requireAuth, getBlogPost);

router.post("/blogs", requireAuth, createBlogPost);

router.put("/blogs/:id", requireAuth, updateBlogPost);

router.delete("/blogs/:id", requireAuth, deleteBlogPost);


export default router;
