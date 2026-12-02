import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Header from "../components/components.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import "../css/CombinedPlan.css";

const GOAL_LABELS = {
    lose_fat: "Lose fat",
    build_muscle: "Build muscle",
    get_stronger: "Get stronger",
    maintain: "Maintain",
    general_fitness: "General fitness",
};

// shows one combined plan: what was adjusted, then each day's workout + meals
function AiCombinedPlan() {
    const { id } = useParams(); // the plan id from the URL /aicombinedplan/:id
    const { authFetch } = useAuth();
    const [combinedPlan, setCombinedPlan] = useState(null);
    const [error, setError] = useState("");
    const [isPinned, setIsPinned] = useState(false);

    // load the combined plan when the page opens
    useEffect(() => {
        const loadPlan = async () => {
            try {
                const res = await authFetch(`/api/combined-plan/${id}`);
                const result = await res.json();

                if (res.ok) {
                    setCombinedPlan(result);
                    setIsPinned(result.isPinned);
                } else {
                    setError(result.message || "Could not load your plan");
                }
            } catch {
                setError("Could not connect to the server");
            }
        };

        loadPlan();
    }, [id, authFetch]);

    // Pin this plan to the dashboard, or unpin it if it's already pinned
    const togglePin = async () => {
        try {
            const res = await authFetch(`/api/combined-plan/${id}/pin`, { method: "PUT" });
            const result = await res.json();

            if (res.ok) {
                setIsPinned(result.pinned);
            } else {
                setError(result.message || "Could not update the pin");
            }
        } catch {
            setError("Could not connect to the server");
        }
    };

    // shortcuts
    const plan = combinedPlan ? combinedPlan.plan : null;
    const gymPlan = combinedPlan ? combinedPlan.gymPlan : null;
    const nutritionPlan = combinedPlan ? combinedPlan.nutritionPlan : null;

    return (
        <>
            <Header />
            <main className="home-content">
                <h1>Your Combined Plan</h1>

                {combinedPlan && (
                    <button className="combined-pin" onClick={togglePin}>
                        {isPinned ? "Unpin from dashboard" : "Pin to dashboard"}
                    </button>
                )}

                {error && <p className="error-message">{error}</p>}
                {!combinedPlan && !error && <p>Loading...</p>}

                {plan && (
                    <div className="combinedplan">
                        {/* links back to the two plans this was built from (null if that plan was deleted) */}
                        <p className="combinedplan-sources">
                            Built from:{" "}
                            {gymPlan ? (
                                <Link to={`/aigymplan/${gymPlan._id}`}>
                                    Gym plan ({GOAL_LABELS[gymPlan.answers.goal]}, {gymPlan.answers.daysPerWeek} days)
                                </Link>
                            ) : "a gym plan (deleted)"}
                            {" + "}
                            {nutritionPlan ? (
                                <Link to={`/ainutritionplan/${nutritionPlan._id}`}>
                                    Nutrition plan ({nutritionPlan.answers.diet} diet)
                                </Link>
                            ) : "a nutrition plan (deleted)"}
                        </p>

                        <p className="combinedplan-summary">{plan.summary}</p>

                        {/* what the AI changed from the original plans, and why */}
                        <section className="combinedplan-day">
                            <h2>What we adjusted</h2>
                            <ul className="combinedplan-list">
                                {plan.adjustments.map((adjustment, index) => (
                                    <li key={index}>{adjustment}</li>
                                ))}
                            </ul>
                        </section>

                        {/* one card per day: that day's workout, then that day's meals */}
                        {plan.days.map((day) => (
                            <section className="combinedplan-day" key={day.day}>
                                <h2>{day.day}: {day.focus}</h2>

                                {/* rest days have no exercises */}
                                {day.exercises.length > 0 ? (
                                    <>
                                        <p><strong>Warm-up:</strong> {day.warmup}</p>
                                        <table className="combinedplan-table">
                                            <thead>
                                                <tr>
                                                    <th>Exercise</th>
                                                    <th>Sets</th>
                                                    <th>Reps</th>
                                                    <th>Rest</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {day.exercises.map((exercise, index) => (
                                                    <tr key={index}>
                                                        <td>
                                                            {exercise.name}
                                                            <div className="combinedplan-notes">{exercise.notes}</div>
                                                        </td>
                                                        <td>{exercise.sets}</td>
                                                        <td>{exercise.reps}</td>
                                                        <td>{exercise.restSeconds}s</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </>
                                ) : (
                                    <p>Rest day: no workout. Focus on recovery.</p>
                                )}

                                <p className="combinedplan-calories">
                                    <strong>Total calories:</strong> {day.totalcalories}
                                </p>
                                <table className="combinedplan-table">
                                    <thead>
                                        <tr>
                                            <th>Meal</th>
                                            <th>Name</th>
                                            <th>Calories</th>
                                            <th>Nutrition</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {day.meals.map((meal, index) => (
                                            <tr key={index}>
                                                <td>{meal.timeofday}</td>
                                                <td>
                                                    {meal.name}
                                                    <div className="combinedplan-notes">{meal.ingredients}</div>
                                                </td>
                                                <td>{meal.calories}</td>
                                                <td>{meal.nutrition}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </section>
                        ))}

                        <h2>Tips</h2>
                        <ul className="combinedplan-list">
                            {plan.tips.map((tip, index) => (
                                <li key={index}>{tip}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <p className="combine-intro"><Link to="/myplans">← Back to my plans</Link></p>
            </main>
        </>
    );
}

export default AiCombinedPlan;
