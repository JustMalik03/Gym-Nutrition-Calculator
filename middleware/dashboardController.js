import User from "../models/user.js";
// imported so Mongoose knows these models when populate() looks them up
import "../models/gymPlan.js";
import "../models/nutritionPlan.js";
import "../models/combinedPlan.js";

// GET /api/dashboard - the logged-in user's pinned gym plan and nutrition plan
const getDashboard = async (req, res) => {
    try {
        // populate() swaps each saved plan id for the actual plan document
        const user = await User.findById(req.userId)
            .select("pinnedGymPlan pinnedNutritionPlan pinnedCombinedPlan")
            .populate("pinnedGymPlan", "answers plan createdAt")
            .populate("pinnedNutritionPlan", "answers plan createdAt")
            .populate("pinnedCombinedPlan", "plan createdAt");

        if (!user) {
            return res.status(401).json({ message: "User no longer exists." });
        }

        // either one can be null if nothing is pinned
        res.status(200).json({
            gymPlan: user.pinnedGymPlan,
            nutritionPlan: user.pinnedNutritionPlan,
            combinedPlan: user.pinnedCombinedPlan,
        });
    } catch (err) {
        console.error("Loading dashboard failed:", err);
        res.status(500).json({ message: "Could not load your dashboard. Please try again." });
    }
}

export { getDashboard };
