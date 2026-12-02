import mongoose from "mongoose";

// A combined plan links one gym plan and one nutrition plan,
// and stores a new AI plan that adjusts both so they work together.
// the two original plans are not changed.
const combinedPlanSchema = new mongoose.Schema(
  {
    // who this combined plan belongs to
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // the two plans it was built from
    gymPlan: { type: mongoose.Schema.Types.ObjectId, ref: "GymPlan", required: true },
    nutritionPlan: { type: mongoose.Schema.Types.ObjectId, ref: "NutritionPlan", required: true },

    // the AI's combined plan (summary, adjustments, days, tips)
    plan: { type: Object, default: null },
  },
  { timestamps: true }
);

const CombinedPlan = mongoose.model("CombinedPlan", combinedPlanSchema);
export default CombinedPlan;
