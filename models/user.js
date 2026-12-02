import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, minlength: 4, maxlength: 26 },
    email: { type: String, required: true, unique: true },
    hashedPassword: { type: String, required: true },
    emailToken: {type: String},
    isVerified: { type: Boolean, default: false },
    bio: {type: String, default: ""},
    avatarURL: {type: String, default: "/images/default-avatar-icon-of-social-media-user-vector.jpg"},
    avatarPublicId: {type: String, default: ""},

    // the plans pinned to the dashboard (one of each, or null when nothing is pinned)
    pinnedGymPlan: { type: mongoose.Schema.Types.ObjectId, ref: "GymPlan", default: null },
    pinnedNutritionPlan: { type: mongoose.Schema.Types.ObjectId, ref: "NutritionPlan", default: null },
    pinnedCombinedPlan: { type: mongoose.Schema.Types.ObjectId, ref: "CombinedPlan", default: null },
  },
  {
    timestamps: true
  }
);

const User = mongoose.model("User", userSchema);
export default User;
