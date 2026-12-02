import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/components";
import { useAuth } from "../context/AuthContext";
import "../css/Dashboard.css";

// turns the saved values into readable text
const GOAL_LABELS = {
    lose_fat: "Lose fat",
    build_muscle: "Build muscle",
    get_stronger: "Get stronger",
    maintain: "Maintain",
    general_fitness: "General fitness",
};

const DIET_LABELS = {
    omnivore: "Anything goes",
    carnivore: "Meats only",
    herbivore: "Vegetarian",
    pescivore: "Pescatarian",
    vegan: "Vegan",
    kosher: "Kosher",
};

function Dashboard(){
    const { user, authFetch } = useAuth();
    const [pinned, setPinned] = useState(null);
    const [error, setError] = useState("");

    // load the pinned plans when the page opens
    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const res = await authFetch("/api/dashboard");
                const result = await res.json();

                if (res.ok) {
                    setPinned(result);
                } else {
                    setError(result.message || "Could not load your dashboard");
                }
            } catch {
                setError("Could not connect to the server");
            }
        };

        loadDashboard();
    }, [authFetch]);

    // shortcuts - either one is null when nothing is pinned
    const gymPlan = pinned ? pinned.gymPlan : null;
    const nutritionPlan = pinned ? pinned.nutritionPlan : null;
    const combinedPlan = pinned ? pinned.combinedPlan : null;

    return(
        <>
        <Header />

        <main className="home-content">
            <h1>Welcome back, {user.username}!</h1>

            {error && <p className="error-message">{error}</p>}
            {!pinned && !error && <p>Loading...</p>}

            {pinned && (
                <div className="dashboard-grid">

                    {/* Pinned gym plan */}
                    <section className="dashboard-card">
                        <h2>Active Gym Plan</h2>
                        {gymPlan ? (
                            <>
                                <p className="dashboard-meta">
                                    {GOAL_LABELS[gymPlan.answers.goal]} · {gymPlan.answers.daysPerWeek} days a week
                                </p>
                                {gymPlan.plan && (
                                    <>
                                        <p>{gymPlan.plan.summary}</p>
                                        <ul className="dashboard-list">
                                            {gymPlan.plan.days.map((day) => (
                                                <li key={day.day}>{day.day}: {day.focus}</li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                                <Link to={`/aigymplan/${gymPlan._id}`} className="dashboard-button">
                                    View full plan
                                </Link>
                            </>
                        ) : (
                            <p>
                                No gym plan pinned yet. Open one from <Link to="/myplans">My Plans</Link> and
                                click "Pin to dashboard".
                            </p>
                        )}
                    </section>

                    {/* Pinned nutrition plan */}
                    <section className="dashboard-card">
                        <h2>Active Nutrition Plan</h2>
                        {nutritionPlan ? (
                            <>
                                <p className="dashboard-meta">
                                    {GOAL_LABELS[nutritionPlan.answers.goal]} · {DIET_LABELS[nutritionPlan.answers.diet]}
                                </p>
                                {nutritionPlan.plan && (
                                    <>
                                        {nutritionPlan.plan.days.length > 0 && (
                                            <p className="dashboard-meta">
                                                About {nutritionPlan.plan.days[0].totalcalories} calories a day
                                            </p>
                                        )}
                                        <p>{nutritionPlan.plan.summary}</p>
                                    </>
                                )}
                                <Link to={`/ainutritionplan/${nutritionPlan._id}`} className="dashboard-button">
                                    View full plan
                                </Link>
                            </>
                        ) : (
                            <p>
                                No nutrition plan pinned yet. Open one from <Link to="/myplans">My Plans</Link> and
                                click "Pin to dashboard".
                            </p>
                        )}
                    </section>

                    {/* Pinned combined plan */}
                    <section className="dashboard-card">
                        <h2>Active Combined Plan</h2>
                        {combinedPlan ? (
                            <>
                                {combinedPlan.plan && (
                                    <>
                                        <p>{combinedPlan.plan.summary}</p>
                                        <ul className="dashboard-list">
                                            {combinedPlan.plan.days.map((day) => (
                                                <li key={day.day}>{day.day}: {day.focus} · {day.totalcalories} cal</li>
                                            ))}
                                        </ul>
                                    </>
                                )}
                                <Link to={`/aicombinedplan/${combinedPlan._id}`} className="dashboard-button">
                                    View full plan
                                </Link>
                            </>
                        ) : (
                            <p>
                                No combined plan pinned yet. Combine a gym plan and a nutrition plan
                                in <Link to="/myplans">My Plans</Link>, then pin it.
                            </p>
                        )}
                    </section>

                </div>
            )}
        </main>

        </>
    );
}

export default Dashboard;
