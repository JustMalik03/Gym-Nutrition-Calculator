// the nutrition plan questions, shared by the nutrition plan page and the "build a nutrition plan too?" popup.
// register and errors come from the form that uses this (its own useForm), passed in as props.
function NutritionPlanFields({ register, errors }) {
    return (
        <>
            <div className="weightInputs">
                <label htmlFor="currentWeight">Current weight:</label>
                <input id="currentWeight" type="number" className="input" {...register("currentWeight", {
                    required: "Current weight is required",
                    valueAsNumber: true,
                    min: { value: 80, message: "Weight must be a realistic number" },
                    max: { value: 400, message: "Weight must be a realistic number" }})} />
                {errors.currentWeight && <span className="error-message">{errors.currentWeight.message}</span>}
                
                <label htmlFor="weightUnit">Select your weight unit:</label>
                <select id="weightUnit" className="input" {...register("weightUnit", { required: "Weight unit is required" })}>
                    <option value="lbs">Pounds (lbs)</option>
                    <option value="kg">Kilograms (kg)</option>
                </select>
                {errors.weightUnit && <span className="error-message">{errors.weightUnit.message}</span>}
            </div>
            
            <label htmlFor="goal">Body goal</label>
            <select id="goal" className="input" {...register("goal", { required: "Pick a goal" })}>
                <option value="">Select...</option>
                <option value="lose_fat">Lose fat</option>
                <option value="maintain">Maintain</option>
                <option value="general_fitness">General fitness</option>
                <option value="build_muscle">Build muscle</option>
            </select>
            {errors.goal && <span className="error-message">{errors.goal.message}</span>}

            <label htmlFor="ingredients">Ingredient availability:</label>
            <select id="ingredients" className="input" {...register("ingredients", { required: "Pick an ingredient availability option" })}>
                <option value="">Select...</option>
                <option value="none">Little to no access to basic ingredients</option>
                <option value="sporadic">Sporadic ability to visit supermarkets</option>
                <option value="regular">Able to purchase from regular grocery stores</option>
                <option value="broad">Wide range of sourcable fresh ingredients</option>
            </select>
            {errors.ingredients && <span className="error-message">{errors.ingredients.message}</span>}

            <div className="restrictions">
                <label htmlFor="diet">Dietary restriction:</label>
                <select id="diet" className="input" {...register("diet", {required: "Pick an dietary option"})}>
                    <option value="">Select...</option>
                    <option value="omnivore">Anything Goes</option>
                    <option value="carnivore">Meats Only</option>
                    <option value="herbivore">Vegetarian</option>
                    <option value="pescivore">Pescitarian</option>
                    <option value="vegan">Vegan</option>
                    <option value="kosher">Kosher</option>
                </select>
                {errors.diet && <span className="error-message">{errors.diet.message}</span>}
                
                <label htmlFor="allergies">Allergy restriction(s):</label>
                <input id="allergies" defaultValue="N/A" className="input" {...register("allergies")}/>
            </div>

            <p>What meals should be excluded from the plan?</p>
            <div className="mealOptions">
                <label><input type="checkbox" value="breakfast" className="input" {...register("nonmeals", {
                    validate: (values = []) => values.length < 3 || "You cannot exclude every meal.",
                })} />Breakfast</label>
                <label><input type="checkbox" value="lunch" {...register("nonmeals")} />Lunch</label>
                <label><input type="checkbox" value="dinner" {...register("nonmeals")} />Dinner</label>
            </div>
            {errors.nonmeals && <span className="error-message">{errors.nonmeals.message}</span>}
        </>
    );
}

export default NutritionPlanFields;
