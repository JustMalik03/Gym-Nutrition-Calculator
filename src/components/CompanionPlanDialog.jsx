import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import GymPlanFields from "./GymPlanFields";
import NutritionPlanFields from "./NutritionPlanFields";
import "../css/GymPlan.css";
import "../css/NutritionPlan.css";
import "../css/CompanionPlanDialog.css";

// nutrition plans have no "get stronger" goal, so use the closest one
function toNutritionGoal(goal) {
    return goal === "get_stronger" ? "build_muscle" : goal;
}

// the popup shown after a plan is created.
function CompanionPlanDialog({ firstType, firstPlanId, firstAnswers }) {
    const { authFetch } = useAuth();
    const navigate = useNavigate();

    // the plan we offer to build: the opposite kind
    const companionType = firstType === "gym" ? "nutrition" : "gym";
    const firstPlanPage = firstType === "gym" ? `/aigymplan/${firstPlanId}` : `/ainutritionplan/${firstPlanId}`;
    const formClass = companionType === "gym" ? "gymplan-form companion-form" : "nutritionplan-form companion-form";

    const [step, setStep] = useState("ask");         
    const [status, setStatus] = useState("");        
    const [serverError, setServerError] = useState("");
    const [companionId, setCompanionId] = useState(null);

    // the questions both plans share start filled in with the first plan's answers 
    let startingValues;
    if (companionType === "nutrition") {
        startingValues = {
            currentWeight: firstAnswers.currentWeight,
            weightUnit: firstAnswers.weightUnit,
            goal: toNutritionGoal(firstAnswers.goal),
            allergies: "N/A",
            nonmeals: [],
        };
    } else {
        startingValues = {
            currentWeight: firstAnswers.currentWeight,
            weightUnit: firstAnswers.weightUnit,
            goal: firstAnswers.goal,
            focusAreas: [],
        };
    }

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        defaultValues: startingValues,
    });

    // build the second plan, then combine the two, then open the combined plan
    const onSubmit = async (data) => {
        setServerError("");
        try {
            //create the companion plan with the normal route 
            let newPlanId = companionId;
            if (!newPlanId) {
                setStatus(`Building your ${companionType} plan... (this can take up to a minute)`);
                const route = companionType === "gym" ? "/api/gym-plan" : "/api/nutrition-plan";
                const res = await authFetch(route, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                });
                const result = await res.json();

                if (!res.ok) {
                    setStatus("");
                    setServerError(result.message || `Could not create the ${companionType} plan`);
                    return;
                }
                newPlanId = result.id;
                setCompanionId(newPlanId);
            }

            // combine the two plans
            setStatus("Combining your two plans... (this can take up to a minute)");
            const gymPlanId = firstType === "gym" ? firstPlanId : newPlanId;
            const nutritionPlanId = firstType === "nutrition" ? firstPlanId : newPlanId;

            const combineRes = await authFetch("/api/combined-plan", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ gymPlanId, nutritionPlanId }),
            });
            const combineResult = await combineRes.json();

            if (!combineRes.ok) {
                setStatus("");
                setServerError(`Your ${companionType} plan was saved, but combining failed. Try again, or combine them later from My Plans.`);
                return;
            }

            navigate(`/aicombinedplan/${combineResult.id}`);
        } catch {
            setStatus("");
            setServerError("Could not connect to the server. Please try again.");
        }
    };

    // clicking outside the popup or pressing Escape closes it
    const handleClose = () => {
        if (!isSubmitting) navigate(firstPlanPage);
    };

    return (
        <Dialog open={true} onClose={handleClose} fullWidth maxWidth="md">
            {step === "ask" ? (
                <>
                    <DialogTitle>Build a {companionType} plan to go with this plan?</DialogTitle>
                    <DialogContent>
                        <p className="companion-text">
                            Your {firstType} plan is ready! We can build a matching {companionType} plan and
                            combine the two into one plan that works together.
                        </p>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => navigate(firstPlanPage)}>No, show my {firstType} plan</Button>
                        <Button variant="contained" onClick={() => setStep("form")}>Yes, build it</Button>
                    </DialogActions>
                </>
            ) : (
                <>
                    <DialogTitle>Your {companionType} plan</DialogTitle>
                    <DialogContent>
                        <p className="companion-text">
                            We filled in what we already know from your {firstType} plan. Answer the rest and
                            we'll build and combine both plans.
                        </p>

                        {/* the same questions as the normal page, from the shared component */}
                        <form
                            id="companion-form"
                            onSubmit={handleSubmit(onSubmit)}
                            className={formClass}
                        >
                            {companionType === "gym"
                                ? <GymPlanFields register={register} errors={errors} />
                                : <NutritionPlanFields register={register} errors={errors} />}
                        </form>

                        {status && <p className="companion-status">{status}</p>}
                        {serverError && <p className="error-message">{serverError}</p>}
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => navigate(firstPlanPage)} disabled={isSubmitting}>
                            Skip, show my {firstType} plan
                        </Button>
                        <Button type="submit" form="companion-form" variant="contained" disabled={isSubmitting}>
                            {isSubmitting ? "Building..." : "Build and combine"}
                        </Button>
                    </DialogActions>
                </>
            )}
        </Dialog>
    );
}

export default CompanionPlanDialog;
