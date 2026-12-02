import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Header from "../components/components.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import "../css/AiGymPlan.css";


function AiGymPlan() {
    const { id } = useParams(); // the plan id from the URL /aiplan/:id
    const { authFetch } = useAuth();
    const [gymPlan, setGymPlan] = useState(null);
    const [error, setError] = useState("");
    const [isPinned, setIsPinned] = useState(false);

    // load the plan from the server when the page opens
    useEffect(() => {
        const loadPlan = async () => {
            try {
                const res = await authFetch(`/api/gym-plan/${id}`);
                const result = await res.json();

                if (res.ok) {
                    setGymPlan(result);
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

    const plan = gymPlan ? gymPlan.plan : null;

    // Pin this plan to the dashboard, or unpin it if it's already pinned
    const togglePin = async () => {
        try {
            const res = await authFetch(`/api/gym-plan/${id}/pin`, { method: "PUT" });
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

    return (
        <>
            <Header />
            <main className="home-content">
                <h1>Your Gym Plan</h1>

                {gymPlan && (
                    <button className="aigymplan-pin" onClick={togglePin}>
                        {isPinned ? "Unpin from dashboard" : "Pin to dashboard"}
                    </button>
                )}

                {error && <p className="error-message">{error}</p>}
                {!gymPlan && !error && <p>Loading...</p>}

                {/* display the plan if it exists, or a message if it doesn't [AI GENERATED] */}

                {gymPlan && !plan && (
                    <p>This plan was saved before AI generation was added.</p>
                )}
                {/* the AI's plan also AI gen */}
                {plan && (
                    <div className="aigymplan">
                        <p className="aigymplan-summary">{plan.summary}</p>

                        {/* one card per day */}
                        {plan.days.map((day) => (
                            <section className="aigymplan-day" key={day.day}>
                                <h2>{day.day}: {day.focus}</h2>
                                <p><strong>Warm-up:</strong> {day.warmup}</p>

                                <table className="aigymplan-table">
                                    <thead>
                                        <tr>
                                            <th>Exercise</th>
                                            <th>Sets</th>
                                            <th>Reps</th>
                                            <th>Rest</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {/* one row per exercise in this day */}
                                        {day.exercises.map((exercise, index) => (
                                            <tr key={index}>
                                                <td>
                                                    {exercise.name}
                                                    <div className="aigymplan-notes">{exercise.notes}</div>
                                                </td>
                                                <td>{exercise.sets}</td>
                                                <td>{exercise.reps}</td>
                                                <td>{exercise.restSeconds}s</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </section>
                        ))}

                        <h2>Tips</h2>
                        <ul className="aigymplan-tips">
                            {plan.tips.map((tip, index) => (
                                <li key={index}>{tip}</li>
                            ))}
                        </ul>
                    </div>

                    /* end of AI generated content */
                )}

            </main>
        </>
    );
}

export default AiGymPlan;
