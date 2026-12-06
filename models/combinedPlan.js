import mongoose from "mongoose";

// A combined plan links one gym plan and one nutrition plan,
// and stores a new AI plan that adjusts both so they work together.
const combinedPlanSchema = new mongoose.Schema(
  {
    // Who this combined plan belongs to
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // The two plans it was built from
    gymPlan: { type: mongoose.Schema.Types.ObjectId, ref: "GymPlan", required: true },
    nutritionPlan: { type: mongoose.Schema.Types.ObjectId, ref: "NutritionPlan", required: true },

    plan: { type: Object, default: null },
  },
  { timestamps: true }
);

const CombinedPlan = mongoose.model("CombinedPlan", combinedPlanSchema);
export default CombinedPlan;
