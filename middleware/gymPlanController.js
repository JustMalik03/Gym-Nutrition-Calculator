import GymPlan from "../models/gymPlan.js";
import User from "../models/user.js";
import { generateGymPlan } from "./gymPlanAI.js";

// Post to save form answers for the loged in user
// now gymplan for user now saved
const createGymPlan = async (req, res) => {
    try {
               //collect the answers from the form
        const {currentWeight, goalWeight, weightUnit,
             goal, experience, equipment, daysPerWeek,
             sessionMinutes, focusAreas} = req.body;

        const answers = {currentWeight, goalWeight, weightUnit,
            goal, experience, equipment, daysPerWeek,
            sessionMinutes, focusAreas};

        const gymPlan = new GymPlan({ user: req.userId, answers });

        // Check the answers against the model's rules BEFORE paying for an AI call
        await gymPlan.validate();

        // Ask the AI for a plan (takes several seconds)
        gymPlan.plan = await generateGymPlan(answers);

        await gymPlan.save(); //database save
        res.status(201).json({ id: gymPlan.id });


    } catch (err) {
        //If a specific rule failed 
        if (err.name === "ValidationError") {
            return res.status(400).json({ message: err.message });
        }
        console.error("Gym plan creation failed:", err);
        res.status(500).json({ message: "Could not generate your plan. Please try again." });

    }
}

//Now we load the plan if it belongs to user
const getGymPlan = async (req, res) => {
    try {
        const gymPlan = await GymPlan.findOne({ _id: req.params.id, user: req.userId });
        if (!gymPlan) {
            return res.status(404).json({ message: "Gym plan not found" });
        }

        // Tell the page whether this plan is the one pinned to the dashboard
        const user = await User.findById(req.userId).select("pinnedGymPlan");
        const isPinned = user !== null && String(user.pinnedGymPlan) === gymPlan.id;

        const planData = gymPlan.toObject();
        planData.isPinned = isPinned;

        res.status(200).json(planData);

    } catch (err){
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Plan not found" });
        }
        return res.status(500).json({ message: err.message });
    }

}

const getMyGymPlans = async (req, res) => {
    try {
        const gymPlans = await GymPlan.find({ user: req.userId })
            .sort({ createdAt: -1 })
            .select("answers.goal answers.daysPerWeek plan.summary createdAt");

        // Mark which one is pinned, so the My Plans page can show Pin / Unpin
        const user = await User.findById(req.userId).select("pinnedGymPlan");
        const plansWithPin = [];
        for (const gymPlan of gymPlans) {
            const planData = gymPlan.toObject();
            planData.isPinned = user !== null && String(user.pinnedGymPlan) === gymPlan.id;
            plansWithPin.push(planData);
        }

        res.status(200).json(plansWithPin);
    } catch (err) {
        console.error("Error fetching gym plans:", err);
        return res.status(500).json({ message: "Could not fetch your gym plans. Please try again." });
    }
}

// PUT /api/gym-plan/:id/pin - pin this plan to the dashboard, or unpin it if it's already pinned
const togglePinGymPlan = async (req, res) => {
    try {
        // Make sure the plan exists AND belongs to the logged-in user
        const gymPlan = await GymPlan.findOne({ _id: req.params.id, user: req.userId });
        if (!gymPlan) {
            return res.status(404).json({ message: "Gym plan not found" });
        }

        const user = await User.findById(req.userId).select("pinnedGymPlan");
        const alreadyPinned = String(user.pinnedGymPlan) === gymPlan.id;

        await User.updateOne(
            { _id: req.userId },
            { pinnedGymPlan: alreadyPinned ? null : gymPlan._id }
        );

        res.status(200).json({ pinned: !alreadyPinned });
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Gym plan not found" });
        }
        console.error("Pinning gym plan failed:", err);
        res.status(500).json({ message: "Could not update the pin. Please try again." });
    }
}

// DELETE /api/gym-plan/:id - delete one of the user's gym plans
const deleteGymPlan = async (req, res) => {
    try {
        const gymPlan = await GymPlan.findOneAndDelete({ _id: req.params.id, user: req.userId });
        if (!gymPlan) {
            return res.status(404).json({ message: "Gym plan not found" });
        }

        // if it was pinned, clear the pin so the dashboard doesn't point at a deleted plan
        const user = await User.findById(req.userId).select("pinnedGymPlan");
        if (user !== null && String(user.pinnedGymPlan) === gymPlan.id) {
            await User.updateOne({ _id: req.userId }, { pinnedGymPlan: null });
        }

        res.status(200).json({ message: "Gym plan deleted" });
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(404).json({ message: "Gym plan not found" });
        }
        console.error("Deleting gym plan failed:", err);
        res.status(500).json({ message: "Could not delete the plan. Please try again." });
    }
}

export { createGymPlan, getGymPlan, getMyGymPlans, togglePinGymPlan, deleteGymPlan };
