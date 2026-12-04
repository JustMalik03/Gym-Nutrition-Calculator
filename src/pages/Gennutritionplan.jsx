import Header from "../components/components.jsx";
import { useForm } from "react-hook-form";
import "../css/NutritionPlan.css";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import NutritionPlanFields from "../components/NutritionPlanFields.jsx";
import CompanionPlanDialog from "../components/CompanionPlanDialog.jsx";


function NutritionPlan(){
    const {
        register, handleSubmit,
        formState: {errors, isSubmitting}
    } = useForm({
        defaultValues: {
            weightUnit: "lbs",
            allergies: "N/A",
            nonmeals: [],
        },

});

const { authFetch } = useAuth();
const [serverError, setServerError] = useState("");
// the plan that was just created ({ id, answers }) - when it's set, the popup opens
const [createdPlan, setCreatedPlan] = useState(null);


const onSubmit = async (data) => {
    setServerError(null); // reset server error before submission
    try{
        const res = await authFetch("/api/nutrition-plan", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });
        const result = await res.json();

        if (res.ok) {
            // instead of going straight to the plan, open the "build a gym plan too?" popup
            setCreatedPlan({ id: result.id, answers: data });
        } else {
            setServerError(result.message || "An error occurred while creating the nutrition plan.");
        }
    } catch (error) {
        setServerError("An error occurred while creating the nutrition plan.");
    }
};


    return(
        <div className="page">
            <Header />
            <main className="home-content nutritionplan-page">
                <container className="topHeaders">
                    <h1 className="headerNutrition">NUTRITION PLAN CREATOR</h1>
                    <h3 className="headerHome"><Link to="/">Go Back</Link></h3>
                </container>
                {/* hidden once the popup opens, so the page and the popup don't both have inputs with the same ids */}
                {!createdPlan && (
                <form onSubmit={handleSubmit(onSubmit)} className="nutritionplan-form">
                    {/* all the questions live in the shared NutritionPlanFields component */}
                    <NutritionPlanFields register={register} errors={errors} />

                    {serverError && <span className="error-message">{serverError}</span>}
                    <button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Generating your plan... (this can take up to a minute)" : "Submit"}
                    </button>
                </form>
                )}
            </main>

            {/* only shown once a plan has been created */}
            {createdPlan && (
                <CompanionPlanDialog firstType="nutrition" firstPlanId={createdPlan.id} firstAnswers={createdPlan.answers} />
            )}
        </div>
    );
}

export default NutritionPlan;
