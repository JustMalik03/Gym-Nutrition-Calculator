import NutritionPlan from "../models/nutritionPlan.js";
import User from "../models/user.js";
import { generateNutritionPlan } from "./nutritionPlanAI.js";

const createNutritionPlan = async (req, res) => {
    try {
        const {currentWeight, weightUnit, goal,
            ingredients, diet, allergies, nonmeals} = req.body;

        const answers = {currentWeight, weightUnit, goal,
            ingredients, diet, allergies, nonmeals};

        const nutritionPlan = new NutritionPlan({ user: req.userId, answers });

        await nutritionPlan.validate();

        nutritionPlan.plan = await generateNutritionPlan(answers);

        await nutritionPlan.save();
        res.status(201).json({ id: nutritionPlan.id });


    } catch (err) { 
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message });
        }
        console.error("Nutrition plan creation failed:", err);
        res.status(500).json({ message: "Could not generate your plan. Please try again." });

    }
}

const getNutritionPlan = async (req, res) => {
    try {
        const nutritionPlan = await NutritionPlan.findOne({ _id: req.params.id, user: req.userId });
        if (!nutritionPlan) {
            return res.status(404).json({ message: "Nutrition plan not found" });
        }

        // tell the page whether this plan is the one pinned to the dashboard
        const user = await User.findById(req.userId).select("pinnedNutritionPlan");
        const isPinned = user !== null && String(user.pinnedNutritionPlan) === nutritionPlan.id;

        const planData = nutritionPlan.toObject();
        planData.isPinned = isPinned;

        res.status(200).json(planData);

    } catch (err){
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Plan not found" });
        }
        return res.status(500).json({ message: err.message });
    }

}

const getMyNutritionPlans = async (req, res) => {
    try {
        const nutritionPlans = await NutritionPlan.find({ user: req.userId })
            .sort({ createdAt: -1 })
            .select("answers.goal answers.diet plan.summary createdAt");

        // mark which one is pinned, so the My Plans page can show Pin / Unpin
        const user = await User.findById(req.userId).select("pinnedNutritionPlan");
        const plansWithPin = [];
        for (const nutritionPlan of nutritionPlans) {
            const planData = nutritionPlan.toObject();
            planData.isPinned = user !== null && String(user.pinnedNutritionPlan) === nutritionPlan.id;
            plansWithPin.push(planData);
        }

        res.status(200).json(plansWithPin);
    } catch (err) {
        console.error("Error fetching nutrition plans:", err);
        return res.status(500).json({ message: "Could not fetch your nutrition plans. Please try again." });
    }
}

// PUT /api/nutrition-plan/:id/pin - pin this plan to the dashboard, or unpin it if it's already pinned
const togglePinNutritionPlan = async (req, res) => {
    try {
        // make sure the plan exists AND belongs to the logged-in user
        const nutritionPlan = await NutritionPlan.findOne({ _id: req.params.id, user: req.userId });
        if (!nutritionPlan) {
            return res.status(404).json({ message: "Nutrition plan not found" });
        }

        const user = await User.findById(req.userId).select("pinnedNutritionPlan");
        const alreadyPinned = String(user.pinnedNutritionPlan) === nutritionPlan.id;

        await User.updateOne(
            { _id: req.userId },
            { pinnedNutritionPlan: alreadyPinned ? null : nutritionPlan._id }
        );

        res.status(200).json({ pinned: !alreadyPinned });
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Nutrition plan not found" });
        }
        console.error("Pinning nutrition plan failed:", err);
        res.status(500).json({ message: "Could not update the pin. Please try again." });
    }
}

// DELETE /api/nutrition-plan/:id - delete one of the user's nutrition plans
const deleteNutritionPlan = async (req, res) => {
    try {
        // only deletes it if it belongs to the logged-in user
        const nutritionPlan = await NutritionPlan.findOneAndDelete({ _id: req.params.id, user: req.userId });
        if (!nutritionPlan) {
            return res.status(404).json({ message: "Nutrition plan not found" });
        }

        // if it was pinned, clear the pin so the dashboard doesn't point at a deleted plan
        const user = await User.findById(req.userId).select("pinnedNutritionPlan");
        if (user !== null && String(user.pinnedNutritionPlan) === nutritionPlan.id) {
            await User.updateOne({ _id: req.userId }, { pinnedNutritionPlan: null });
        }

        // combined plans built from this one are kept - they have their own copy of the plan
        res.status(200).json({ message: "Nutrition plan deleted" });
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Nutrition plan not found" });
        }
        console.error("Deleting nutrition plan failed:", err);
        res.status(500).json({ message: "Could not delete the plan. Please try again." });
    }
}

export { createNutritionPlan, getNutritionPlan, getMyNutritionPlans, togglePinNutritionPlan, deleteNutritionPlan };