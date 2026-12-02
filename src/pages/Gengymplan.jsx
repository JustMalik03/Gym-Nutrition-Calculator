import Header from "../components/components.jsx";
import { useForm } from "react-hook-form";
import "../css/GymPlan.css";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import GymPlanFields from "../components/GymPlanFields.jsx";
import CompanionPlanDialog from "../components/CompanionPlanDialog.jsx";


function GymPlan(){
    const {
        register, handleSubmit,
        formState: {errors, isSubmitting}
    } = useForm({
        defaultValues: {
            weightUnit: "lbs",
            focusAreas: [],
        },

});

const { authFetch } = useAuth();
const [serverError, setServerError] = useState("");
// the plan that was just created ({ id, answers }) - when it's set, the popup opens
const [createdPlan, setCreatedPlan] = useState(null);


const onSubmit = async (data) => {
    setServerError(null); // reset server error before submission
    try{
        const res = await authFetch("/api/gym-plan", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });
        const result = await res.json();

        if (res.ok) {
            // instead of going straight to the plan, open the "build a nutrition plan too?" popup
            setCreatedPlan({ id: result.id, answers: data });
        } else {
            setServerError(result.message || "An error occurred while creating the gym plan.");
        }
    } catch (error) {
        setServerError("An error occurred while creating the gym plan.");
    }
};


    return(
        <>
        <Header />
        <main className="home-content gymplan-page">
        <h1> GYM PLAN</h1>
        {/* hidden once the popup opens, so the page and the popup don't both have inputs with the same ids */}
        {!createdPlan && (
        <form onSubmit={handleSubmit(onSubmit)} className="gymplan-form">
        {/* all the questions live in the shared GymPlanFields component */}
        <GymPlanFields register={register} errors={errors} />

        {serverError && <span className="error-message">{serverError}</span>}
        <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Generating your plan... (this can take up to a minute)" : "Submit"}
        </button>
        </form>
        )}
        <p id="go-home">Want to go home page? <Link to="/">Home</Link></p>
        </main>

        {/* only shown once a plan has been created */}
        {createdPlan && (
            <CompanionPlanDialog firstType="gym" firstPlanId={createdPlan.id} firstAnswers={createdPlan.answers} />
        )}
        </>
    );}

export default GymPlan;
