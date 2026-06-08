export type MuscleGroup = "Dada" | "Punggung" | "Kaki" | "Core" | "Lengan" | "Bahu";

export interface Exercise {
  name: string;
  icon: string; // emoji
}

export const EXERCISES: Record<MuscleGroup, Exercise[]> = {
  Dada: [
    { name: "Bench Press", icon: "🏋️" },
    { name: "Incline Bench Press", icon: "🏋️" },
    { name: "Dumbbell Fly", icon: "💪" },
    { name: "Cable Crossover", icon: "💪" },
    { name: "Push Up", icon: "🤸" },
    { name: "Dips", icon: "🤸" },
    { name: "Decline Bench Press", icon: "🏋️" },
    { name: "Chest Press Machine", icon: "🏋️" },
  ],
  Punggung: [
    { name: "Pull Up", icon: "🤸" },
    { name: "Deadlift", icon: "🏋️" },
    { name: "Barbell Row", icon: "🏋️" },
    { name: "Lat Pulldown", icon: "🏋️" },
    { name: "Cable Row", icon: "🏋️" },
    { name: "T-Bar Row", icon: "🏋️" },
    { name: "Single-Arm Dumbbell Row", icon: "🏋️" },
    { name: "Face Pull", icon: "🏋️" },
  ],
  Kaki: [
    { name: "Squat", icon: "🦵" },
    { name: "Leg Press", icon: "🦵" },
    { name: "Romanian Deadlift", icon: "🦵" },
    { name: "Leg Extension", icon: "🦵" },
    { name: "Leg Curl", icon: "🦵" },
    { name: "Calf Raises", icon: "🦵" },
    { name: "Lunges", icon: "🦵" },
    { name: "Hack Squat", icon: "🦵" },
  ],
  Core: [
    { name: "Plank", icon: "🧘" },
    { name: "Crunches", icon: "🤸" },
    { name: "Russian Twist", icon: "🧘" },
    { name: "Leg Raise", icon: "🤸" },
    { name: "Ab Rollout", icon: "🤸" },
    { name: "Cable Crunch", icon: "🏋️" },
    { name: "Mountain Climbers", icon: "🤸" },
    { name: "Hanging Knee Raise", icon: "🤸" },
  ],
  Lengan: [
    { name: "Bicep Curl", icon: "💪" },
    { name: "Hammer Curl", icon: "💪" },
    { name: "Preacher Curl", icon: "💪" },
    { name: "Tricep Pushdown", icon: "💪" },
    { name: "Skull Crusher", icon: "💪" },
    { name: "Overhead Tricep Extension", icon: "💪" },
    { name: "Forearm Wrist Curl", icon: "💪" },
    { name: "Forearm Reverse Curl", icon: "💪" },
  ],
  Bahu: [
    { name: "Overhead Press", icon: "🏋️" },
    { name: "Military Press", icon: "🏋️" },
    { name: "Lateral Raise", icon: "💪" },
    { name: "Front Raise", icon: "💪" },
    { name: "Rear Delt Fly", icon: "💪" },
    { name: "Shrugs", icon: "🏋️" },
    { name: "Arnold Press", icon: "💪" },
    { name: "Upright Row", icon: "🏋️" },
  ],
};

export const MUSCLE_GROUPS: { key: MuscleGroup; label: string; icon: string; desc: string }[] = [
  { key: "Dada", label: "Dada", icon: "🫁", desc: "Pectoralis Major & Minor" },
  { key: "Punggung", label: "Punggung", icon: "🔙", desc: "Latissimus, Rhomboid, Trapezius" },
  { key: "Kaki", label: "Kaki", icon: "🦵", desc: "Quadriceps, Hamstring, Calves" },
  { key: "Core", label: "Core", icon: "⚡", desc: "Abs, Obliques, Lower Back" },
  { key: "Lengan", label: "Lengan", icon: "💪", desc: "Biceps, Triceps, Forearms" },
  { key: "Bahu", label: "Bahu", icon: "🛡️", desc: "Deltoids, Trapezius" },
];
