import CombinedPlan from "../models/combinedPlan.js";
import GymPlan from "../models/gymPlan.js";
import NutritionPlan from "../models/nutritionPlan.js";
import User from "../models/user.js";
import { generateCombinedPlan } from "./combinedPlanAI.js";

// POST /api/combined-plan - combine one of the user's gym plans with one of their nutrition plans
const createCombinedPlan = async (req, res) => {
    try {
        const { gymPlanId, nutritionPlanId } = req.body;

        if (!gymPlanId || !nutritionPlanId) {
            return res.status(400).json({ message: "Pick a gym plan and a nutrition plan" });
        }

        // Both plans must exist AND belong to the logged-in user
        const gymPlan = await GymPlan.findOne({ _id: gymPlanId, user: req.userId });
        const nutritionPlan = await NutritionPlan.findOne({ _id: nutritionPlanId, user: req.userId });

        if (!gymPlan || !nutritionPlan) {
            return res.status(404).json({ message: "Plan not found" });
        }

        // Plans saved before AI generation was added have nothing to combine
        if (!gymPlan.plan || !nutritionPlan.plan) {
            return res.status(400).json({ message: "Both plans need an AI-generated plan to combine" });
        }

        // Ask the AI to combine them (
        const plan = await generateCombinedPlan(gymPlan, nutritionPlan);

        const combinedPlan = new CombinedPlan({
            user: req.userId,
            gymPlan: gymPlan._id,
            nutritionPlan: nutritionPlan._id,
            plan,
        });

        await combinedPlan.save();
        res.status(201).json({ id: combinedPlan.id });

    } catch (err) {
        // An id that isn't a valid MongoDB id
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Plan not found" });
        }
        console.error("Combined plan creation failed:", err);
        res.status(500).json({ message: "Could not combine your plans. Please try again." });
    }
}

// GET /api/combined-plan/:id - load one combined plan, only if it belongs to the user
const getCombinedPlan = async (req, res) => {
    try {
        const combinedPlan = await CombinedPlan.findOne({ _id: req.params.id, user: req.userId })
            .populate("gymPlan", "answers.goal answers.daysPerWeek")
            .populate("nutritionPlan", "answers.goal answers.diet");

        if (!combinedPlan) {
            return res.status(404).json({ message: "Combined plan not found" });
        }

        // Tell the page whether this plan is the one pinned to the dashboard
        const user = await User.findById(req.userId).select("pinnedCombinedPlan");
        const isPinned = user !== null && String(user.pinnedCombinedPlan) === combinedPlan.id;

        const planData = combinedPlan.toObject();
        planData.isPinned = isPinned;

        res.status(200).json(planData);

    } catch (err) {
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Combined plan not found" });
        }
        return res.status(500).json({ message: err.message });
    }
}

// GET /api/combined-plan - list all of the user's combined plans 
const getMyCombinedPlans = async (req, res) => {
    try {
        const combinedPlans = await CombinedPlan.find({ user: req.userId })
            .sort({ createdAt: -1 })
            .select("plan.summary gymPlan nutritionPlan createdAt")
            .populate("gymPlan", "answers.goal answers.daysPerWeek")
            .populate("nutritionPlan", "answers.goal answers.diet");

        // Mark which one is pinned, so the My Plans page can show Pin / Unpin
        const user = await User.findById(req.userId).select("pinnedCombinedPlan");
        const plansWithPin = [];
        for (const combinedPlan of combinedPlans) {
            const planData = combinedPlan.toObject();
            planData.isPinned = user !== null && String(user.pinnedCombinedPlan) === combinedPlan.id;
            plansWithPin.push(planData);
        }

        res.status(200).json(plansWithPin);
    } catch (err) {
        console.error("Error fetching combined plans:", err);
        return res.status(500).json({ message: "Could not fetch your combined plans. Please try again." });
    }
}

// PUT /api/combined-plan/:id/pin - pin this plan to the dashboard, or unpin it if it's already pinned
const togglePinCombinedPlan = async (req, res) => {
    try {
        // Make sure the plan exists AND belongs to the logged-in user
        const combinedPlan = await CombinedPlan.findOne({ _id: req.params.id, user: req.userId });
        if (!combinedPlan) {
            return res.status(404).json({ message: "Combined plan not found" });
        }

        const user = await User.findById(req.userId).select("pinnedCombinedPlan");
        const alreadyPinned = String(user.pinnedCombinedPlan) === combinedPlan.id;

        // Pinning saves this plan's id on the user (replacing any older pin); unpinning clears it
        await User.updateOne(
            { _id: req.userId },
            { pinnedCombinedPlan: alreadyPinned ? null : combinedPlan._id }
        );

        res.status(200).json({ pinned: !alreadyPinned });
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Combined plan not found" });
        }
        console.error("Pinning combined plan failed:", err);
        res.status(500).json({ message: "Could not update the pin. Please try again." });
    }
}

// DELETE /api/combined-plan/:id - delete one of the user's combined plans
const deleteCombinedPlan = async (req, res) => {
    try {
        const combinedPlan = await CombinedPlan.findOneAndDelete({ _id: req.params.id, user: req.userId });
        if (!combinedPlan) {
            return res.status(404).json({ message: "Combined plan not found" });
        }

        // if it was pinned, clear the pin so the dashboard doesn't point at a deleted plan
        const user = await User.findById(req.userId).select("pinnedCombinedPlan");
        if (user !== null && String(user.pinnedCombinedPlan) === combinedPlan.id) {
            await User.updateOne({ _id: req.userId }, { pinnedCombinedPlan: null });
        }

        res.status(200).json({ message: "Combined plan deleted" });
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Combined plan not found" });
        }
        console.error("Deleting combined plan failed:", err);
        res.status(500).json({ message: "Could not delete the plan. Please try again." });
    }
}

export { createCombinedPlan, getCombinedPlan, getMyCombinedPlans, togglePinCombinedPlan, deleteCombinedPlan };
