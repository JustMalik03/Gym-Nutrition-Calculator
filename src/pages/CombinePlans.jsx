import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import Header from "../components/components.jsx";
import { useAuth } from "../context/AuthContext";
import "../css/CombinedPlan.css";

const GOAL_LABELS = {
    lose_fat: "Lose fat",
    build_muscle: "Build muscle",
    get_stronger: "Get stronger",
    maintain: "Maintain",
    general_fitness: "General fitness",
};

// page where the user picks one gym plan and one nutrition plan to combine
function CombinePlans() {
    const { authFetch } = useAuth();
    const navigate = useNavigate();
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

    const [gymPlans, setGymPlans] = useState([]);
    const [nutritionPlans, setNutritionPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [serverError, setServerError] = useState("");

    // load the user's plans for the two dropdowns
    useEffect(() => {
        const loadPlans = async () => {
            try {
                const [gymRes, nutritionRes] = await Promise.all([
                    authFetch("/api/gym-plan"),
                    authFetch("/api/nutrition-plan"),
                ]);
                const gymResult = await gymRes.json();
                const nutritionResult = await nutritionRes.json();

                // only plans that have an AI plan can be combined
                if (gymRes.ok) setGymPlans(gymResult.filter((plan) => plan.plan));
                if (nutritionRes.ok) setNutritionPlans(nutritionResult.filter((plan) => plan.plan));
            } catch {
                setServerError("Could not connect to the server");
            } finally {
                setLoading(false);
            }
        };

        loadPlans();
    }, [authFetch]);

    // send the two chosen plan ids to the server; on success, go to the new combined plan
    const onSubmit = async (data) => {
        setServerError("");
        try {
            const res = await authFetch("/api/combined-plan", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data), // { gymPlanId, nutritionPlanId }
            });
            const result = await res.json();

            if (res.ok) {
                navigate(`/aicombinedplan/${result.id}`);
            } else {
                setServerError(result.message || "Could not combine your plans");
            }
        } catch {
            setServerError("Could not connect to the server. Please try again.");
        }
    };

    const hasBothKinds = gymPlans.length > 0 && nutritionPlans.length > 0;

    return (
        <>
            <Header />
            <main className="home-content">
                <h1>Combine Two Plans</h1>
                <p className="combine-intro">
                    Pick one gym plan and one nutrition plan. We'll build a new plan that adjusts both to
                    work together. Your original plans stay the same.
                </p>

                {loading && <p>Loading your plans...</p>}

                {/* you need at least one of each kind before you can combine */}
                {!loading && !hasBothKinds && (
                    <p className="combine-intro">
                        You need at least one gym plan and one nutrition plan first.{" "}
                        <Link to="/gymplan">Make a gym plan</Link> · <Link to="/nutritionplan">Make a nutrition plan</Link>
                    </p>
                )}

                {!loading && hasBothKinds && (
                    <form onSubmit={handleSubmit(onSubmit)} className="combine-form">
                        <label htmlFor="gymPlanId">Gym plan</label>
                        <select id="gymPlanId" {...register("gymPlanId", { required: "Pick a gym plan" })}>
                            <option value="">Select...</option>
                            {gymPlans.map((gymPlan) => (
                                <option key={gymPlan._id} value={gymPlan._id}>
                                    {GOAL_LABELS[gymPlan.answers.goal]}, {gymPlan.answers.daysPerWeek} days a week
                                    ({new Date(gymPlan.createdAt).toLocaleDateString()})
                                </option>
                            ))}
                        </select>
                        {errors.gymPlanId && <span className="error-message">{errors.gymPlanId.message}</span>}

                        <label htmlFor="nutritionPlanId">Nutrition plan</label>
                        <select id="nutritionPlanId" {...register("nutritionPlanId", { required: "Pick a nutrition plan" })}>
                            <option value="">Select...</option>
                            {nutritionPlans.map((nutritionPlan) => (
                                <option key={nutritionPlan._id} value={nutritionPlan._id}>
                                    {GOAL_LABELS[nutritionPlan.answers.goal]}, {nutritionPlan.answers.diet} diet
                                    ({new Date(nutritionPlan.createdAt).toLocaleDateString()})
                                </option>
                            ))}
                        </select>
                        {errors.nutritionPlanId && <span className="error-message">{errors.nutritionPlanId.message}</span>}

                        {serverError && <span className="error-message">{serverError}</span>}
                        <button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Combining your plans... (this can take up to a minute)" : "Create combined plan"}
                        </button>
                    </form>
                )}

                {/* shown when the plans couldn't load at all */}
                {!loading && serverError && !hasBothKinds && <p className="error-message">{serverError}</p>}

                <p className="combine-intro"><Link to="/myplans">← Back to my plans</Link></p>
            </main>
        </>
    );
}

export default CombinePlans;
