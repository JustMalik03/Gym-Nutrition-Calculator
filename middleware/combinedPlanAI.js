import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import "dotenv/config.js";

const openai = new OpenAI();

// ---- The shape the AI's combined plan will have ----
// it reuses the pieces from the gym plan (exercises) and the nutrition plan (meals)

const ExerciseSchema = z.object({
  name: z.string(),
  sets: z.number(),
  reps: z.string(),
  restSeconds: z.number(),
  notes: z.string(),
});

const MealSchema = z.object({
  timeofday: z.string(),
  name: z.string(),
  calories: z.number(),
  nutrition: z.string(),
  ingredients: z.string(),
  notes: z.string(),
});

// one day = that day's workout + that day's meals
const DaySchema = z.object({
  day: z.string(),                     // "Monday"
  focus: z.string(),                   // "Chest & Triceps" or "Rest day"
  warmup: z.string(),                  // empty on rest days
  exercises: z.array(ExerciseSchema),  // empty on rest days
  totalcalories: z.number(),
  meals: z.array(MealSchema),
});

const PlanSchema = z.object({
  summary: z.string(),
  adjustments: z.array(z.string()),    // what was changed from the original plans, and why
  days: z.array(DaySchema),
  tips: z.array(z.string()),
});

// ---- Instructions for the AI ----
const SYSTEM_PROMPT = `You are an experienced personal trainer and nutrition coach.
You will receive a person's existing gym plan and nutrition plan, plus the answers they gave for each.
Combine them into one weekly plan where the training and the eating support each other.
- Cover all 7 days of the week. Use the gym plan's workouts on training days. The other days are
  rest days: set the focus to "Rest day", leave the warm-up empty, and give no exercises.
- Keep the workouts close to the original gym plan unless a change is needed to fit the goals.
- Keep the person's diet type, allergies, skipped meals and ingredient availability from the
  nutrition plan. Never add foods that conflict with them.
- Eat more calories and carbohydrates on training days than on rest days, and include enough
  protein for the training goal.
- Time meals around workouts, for example a pre-workout snack and a post-workout meal.
- If the two plans' goals conflict, choose a sensible combined goal.
- In "adjustments", list each important change compared to the original plans and briefly explain why.`;

// turns both plans into a message for the AI
function describePlans(gymPlan, nutritionPlan) {
  return `Please combine my gym plan and my nutrition plan into one weekly plan.

My gym plan answers:
${JSON.stringify(gymPlan.answers)}

My gym plan:
${JSON.stringify(gymPlan.plan)}

My nutrition plan answers:
${JSON.stringify(nutritionPlan.answers)}

My nutrition plan:
${JSON.stringify(nutritionPlan.plan)}`;
}

// sends both plans to GPT-5.6 Luna and returns the combined plan in PlanSchema's shape
async function generateCombinedPlan(gymPlan, nutritionPlan) {
  const response = await openai.responses.parse({
    model: "gpt-5.6-luna",
    max_output_tokens: 32000, // a full week of workouts + meals needs more room than one plan
    reasoning: { effort: "medium" },
    input: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: describePlans(gymPlan, nutritionPlan) },
    ],
    text: {
      format: zodTextFormat(PlanSchema, "combined_plan"),
    },
  });

  // the AI declined, ran out of room, or the answer didn't match the shape
  if (!response.output_parsed) {
    throw new Error("The AI could not create a combined plan");
  }

  return response.output_parsed;
}

export { generateCombinedPlan };
