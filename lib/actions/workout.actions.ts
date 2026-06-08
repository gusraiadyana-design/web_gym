"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export interface WorkoutSet {
  weight: string;
  reps: string;
}

export interface WorkoutLog {
  id: string;
  user_id: string;
  logged_date: string;
  exercise_name: string;
  sets: WorkoutSet[];
  is_program_placeholder: boolean;
  created_at: string;
}

export async function saveWorkoutLog(
  date: string,
  exerciseName: string,
  sets: WorkoutSet[]
): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // Check if there is an existing log for today and this exercise
  const { data: existing, error: selectErr } = await supabase
    .from("workout_logs")
    .select("id")
    .eq("user_id", user.id)
    .eq("logged_date", date)
    .eq("exercise_name", exerciseName)
    .maybeSingle();

  if (selectErr) {
    console.error("Error checking existing log:", selectErr);
    throw selectErr;
  }

  if (existing) {
    const { error: updateErr } = await supabase
      .from("workout_logs")
      .update({
        sets,
        is_program_placeholder: false
      })
      .eq("id", existing.id);

    if (updateErr) throw updateErr;
  } else {
    const { error: insertErr } = await supabase
      .from("workout_logs")
      .insert({
        user_id: user.id,
        logged_date: date,
        exercise_name: exerciseName,
        sets,
        is_program_placeholder: false
      });

    if (insertErr) throw insertErr;
  }

  // Revalidate dashboard and main pages
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/kalender");
  revalidatePath("/dashboard/profil");
}

export async function getTodayWorkouts(date: string): Promise<WorkoutLog[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("user_id", user.id)
    .eq("logged_date", date)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching workouts:", error);
    return [];
  }

  return (data as WorkoutLog[]) || [];
}

export async function deleteWorkoutSession(date: string): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("workout_logs")
    .delete()
    .eq("user_id", user.id)
    .eq("logged_date", date);

  if (error) {
    console.error("Error deleting workout session:", error);
    throw new Error("Gagal menghapus sesi latihan");
  }

  revalidatePath("/dashboard/profil");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/kalender");
}
