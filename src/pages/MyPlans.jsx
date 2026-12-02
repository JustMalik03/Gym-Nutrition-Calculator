import {useEffect, useState} from "react";
import { Link } from "react-router-dom";
import Header from "../components/components.jsx";
import {useAuth} from "../context/AuthContext";
import "../css/MyPlans.css";


const GOAL_LABELS = {
    lose_fat: "Lose fat",
    build_muscle: "Build muscle",
    get_stronger: "Get stronger",
    maintain: "Maintain",
    general_fitness: "General fitness",
};

function MyPlans(){
    const {authFetch} = useAuth();
    const [gymPlans, setGymPlans] = useState([]);
    const [gymLoading, setGymLoading] = useState(true);
    const [gymError, setGymError] = useState("");
    const [nutritionPlans, setNutritionPlans] = useState([]);
    const [nutritionLoading, setNutritionLoading] = useState(true);
    const [nutritionError, setNutritionError] = useState("");
    const [combinedPlans, setCombinedPlans] = useState([]);
    const [combinedLoading, setCombinedLoading] = useState(true);
    const [combinedError, setCombinedError] = useState("");
    const [pinError, setPinError] = useState("");

    useEffect(() => {
        const loadPlans = async () => {
            try {
                const [gymRes, nutritionRes, combinedRes] = await Promise.all([
                    authFetch("/api/gym-plan"),
                    authFetch("/api/nutrition-plan"),
                    authFetch("/api/combined-plan"),
                ]);
                const gymResult = await gymRes.json();
                const nutritionResult = await nutritionRes.json();
                const combinedResult = await combinedRes.json();

                if (gymRes.ok) {
                    setGymPlans(gymResult);
                } else {
                    setGymError(gymResult.message || "Failed to fetch gym plans");
                }

                if (nutritionRes.ok) {
                    setNutritionPlans(nutritionResult);
                } else {
                    setNutritionError(nutritionResult.message || "Failed to fetch nutrition plans");
                }

                if (combinedRes.ok) {
                    setCombinedPlans(combinedResult);
                } else {
                    setCombinedError(combinedResult.message || "Failed to fetch combined plans");
                }

            } catch (error) {
                console.error("Error occurred while fetching plans:", error);
                setGymError("Could not connect.");
                setNutritionError("Could not connect.");
                setCombinedError("Could not connect.");
            } finally {
                setGymLoading(false);
                setNutritionLoading(false);
                setCombinedLoading(false);
            }
        };

        loadPlans();
    }, [authFetch]);

    // Pin or unpin a plan straight from its card.
    // setPlans is the setter for that list, so the buttons update without reloading the page.
   //AI Gen
    const togglePin = async (type, id, plans, setPlans) => {
        setPinError("");
        try {
            const res = await authFetch(`/api/${type}/${id}/pin`, { method: "PUT" });
            const result = await res.json();

            if (res.ok) {
                // Only one plan of each type can be pinned, so update every card in that list:
                // this card is pinned if the server says so, every other card is unpinned
                const updatedPlans = plans.map((plan) => {
                    return { ...plan, isPinned: plan._id === id && result.pinned };
                });
                setPlans(updatedPlans);
            } else {
                setPinError(result.message || "Could not update the pin");
            }
        } catch {
            setPinError("Could not connect to the server");
        }
    };
    //end of AI Gen

    // delete a plan 
    const deletePlan = async (type, id, plans, setPlans) => {

        if (!window.confirm("Delete this plan? This can't be undone.")) return;

        setPinError("");
        try {
            const res = await authFetch(`/api/${type}/${id}`, { method: "DELETE" });
            const result = await res.json();

            if (res.ok) {
                // remove the deleted plan's card: keep every plan except this one
                setPlans(plans.filter((plan) => plan._id !== id));
            } else {
                setPinError(result.message || "Could not delete the plan");
            }
        } catch {
            setPinError("Could not connect to the server");
        }
    };

    return (
        <div className="myplans-page">
            <Header />
            <main className="home-content">
                {pinError && <p className="error-message">{pinError}</p>}

                <div className="planscontainer">
                    <div className="planbox">
                        <h1>Gym Plans</h1>

                        {gymError && <p className="error-message">{gymError}</p>}
                        {gymLoading && <p className="loading">Loading...</p>}

                        {!gymLoading && gymPlans.length === 0 && (
                            <p>You have no saved gym plans. <Link to="/gymplan">Create a new plan</Link>.</p>
                        )}
                        {/*Ai Generated*/}
                        {gymPlans && gymPlans.length > 0 && (
                            <div className="myplans-list">
                                {gymPlans.map((gymPlan) => (
                                    <div className="myplans-card" key={gymPlan._id}>
                                        <Link to={`/aigymplan/${gymPlan._id}`} className="myplans-card-link">
                                            <h2>
                                                {GOAL_LABELS[gymPlan.answers.goal]} -- {gymPlan.answers.daysPerWeek} days a week
                                            </h2>
                                            <p className="myplans-date">
                                                Created {new Date(gymPlan.createdAt).toLocaleDateString()}
                                            </p>
                                            {gymPlan.plan && <p>{gymPlan.plan.summary}</p>}
                                        </Link>
                                        <div className="myplans-actions">
                                            <button
                                                className="myplans-pin"
                                                onClick={() => togglePin("gym-plan", gymPlan._id, gymPlans, setGymPlans)}
                                            >
                                                {gymPlan.isPinned ? "Unpin" : "Pin"}
                                            </button>
                                            <button
                                                className="myplans-delete"
                                                onClick={() => deletePlan("gym-plan", gymPlan._id, gymPlans, setGymPlans)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        <p><Link to="/gymplan">+ Generate a gym plan</Link></p>
                        {/* end of Ai Generated*/}
                    </div>
                    <div className="planbox">
                        <h1>Nutrition Plans</h1>

                        {nutritionError && <p className="error-message">{nutritionError}</p>}
                        {nutritionLoading && <p className="loading">Loading...</p>}
                        {!nutritionLoading && nutritionPlans.length === 0 && (
                            <p>You have no saved nutrition plans. <Link to="/nutritionplan">Create a new plan</Link>.</p>
                        )}

                        {nutritionPlans && nutritionPlans.length > 0 && (
                            <div className="myplans-list">
                                {nutritionPlans.map((nutritionPlan) => (
                                    <div className="myplans-card" key={nutritionPlan._id}>
                                        <Link to={`/ainutritionplan/${nutritionPlan._id}`} className="myplans-card-link">
                                            <h2>
                                                {GOAL_LABELS[nutritionPlan.answers.goal]} -- {nutritionPlan.answers.diet} diet
                                            </h2>
                                            <p className="myplans-date">
                                                Created {new Date(nutritionPlan.createdAt).toLocaleDateString()}
                                            </p>
                                            {nutritionPlan.plan && <p>{nutritionPlan.plan.summary}</p>}
                                        </Link>
                                        <div className="myplans-actions">
                                            <button
                                                className="myplans-pin"
                                                onClick={() => togglePin("nutrition-plan", nutritionPlan._id, nutritionPlans, setNutritionPlans)}
                                            >
                                                {nutritionPlan.isPinned ? "Unpin" : "Pin"}
                                            </button>
                                            <button
                                                className="myplans-delete"
                                                onClick={() => deletePlan("nutrition-plan", nutritionPlan._id, nutritionPlans, setNutritionPlans)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        <p><Link to="/nutritionplan">+ Generate a nutrition plan</Link></p>
                    </div>
                </div>

                <div className="planbox combined-box">
                    <h1>Combined Plans</h1>
                    <p className="combined-intro">
                        A combined plan takes one gym plan and one nutrition plan and adjusts them to work together.
                    </p>

                    {combinedError && <p className="error-message">{combinedError}</p>}
                    {combinedLoading && <p className="loading">Loading...</p>}
                    {!combinedLoading && combinedPlans.length === 0 && (
                        <p>You have no combined plans yet.</p>
                    )}
                    {/*AI Gen*/}
    
                    {combinedPlans && combinedPlans.length > 0 && (
                        <div className="myplans-list">
                            {combinedPlans.map((combinedPlan) => (
                                <div className="myplans-card" key={combinedPlan._id}>
                                    <Link to={`/aicombinedplan/${combinedPlan._id}`} className="myplans-card-link">
                                        <h2>
                                            {/* The original plans may have been deleted, so check they exist */}
                                            Gym: {combinedPlan.gymPlan ? GOAL_LABELS[combinedPlan.gymPlan.answers.goal] : "(deleted)"}
                                            {" + "}
                                            Nutrition: {combinedPlan.nutritionPlan ? combinedPlan.nutritionPlan.answers.diet + " diet" : "(deleted)"}
                                        </h2>
                                        <p className="myplans-date">
                                            Created {new Date(combinedPlan.createdAt).toLocaleDateString()}
                                        </p>
                                        {combinedPlan.plan && <p>{combinedPlan.plan.summary}</p>}
                                    </Link>
                                    <div className="myplans-actions">
                                        <button
                                            className="myplans-pin"
                                            onClick={() => togglePin("combined-plan", combinedPlan._id, combinedPlans, setCombinedPlans)}
                                        >
                                            {combinedPlan.isPinned ? "Unpin" : "Pin"}
                                        </button>
                                        <button
                                            className="myplans-delete"
                                            onClick={() => deletePlan("combined-plan", combinedPlan._id, combinedPlans, setCombinedPlans)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    <p><Link to="/combineplans">+ Combine two plans</Link></p>
                </div>
                {/* end of AI Gen*/}
            </main>
        </div>
    );
}

export default MyPlans;
