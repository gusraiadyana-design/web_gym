"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { PROGRAMS, getDayOfWeekKey } from "@/lib/programs";
import { EXERCISES } from "@/lib/exercises";

function getMuscleGroup(name: string): string {
  for (const [group, list] of Object.entries(EXERCISES)) {
    if (list.some((ex) => ex.name.toLowerCase() === name.toLowerCase())) {
      return group;
    }
  }
  return "Lainnya";
}

// ─── Get or create session for a date ───────────────────────────────
export async function getOrCreateSession(date: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: existing } = await supabase
    .from("workout_sessions")
    .select("id")
    .eq("user_id", user.id)
    .eq("date", date)
    .single();

  if (existing) return existing.id as string;

  const { data: newSession, error } = await supabase
    .from("workout_sessions")
    .insert({ user_id: user.id, date })
    .select("id")
    .single();

  if (error) throw error;
  return newSession.id as string;
}

// ─── Add Exercise + Sets ─────────────────────────────────────────────
export async function addExerciseWithSets(
  sessionId: string,
  exerciseName: string,
  muscleGroup: string,
  sets: { weight_kg: number | null; reps: number | null }[]
) {
  try {
    const supabase = await createClient();

    const { data: exercise, error: exErr } = await supabase
      .from("workout_exercises")
      .insert({ session_id: sessionId, name: exerciseName, muscle_group: muscleGroup })
      .select("id")
      .single();

    if (exErr) {
      console.error("SUPABASE WORKOUT_EXERCISES INSERT ERROR:", exErr);
      throw new Error(`Gagal memasukkan latihan "${exerciseName}": ${exErr.message} (Code: ${exErr.code})`);
    }

    if (sets.length > 0) {
      const setRows = sets.map((s, i) => ({
        exercise_id: exercise.id,
        set_number: i + 1,
        weight_kg: s.weight_kg,
        reps: s.reps,
      }));
      const { error: setsErr } = await supabase.from("exercise_sets").insert(setRows);
      if (setsErr) {
        console.error("SUPABASE EXERCISE_SETS INSERT ERROR:", setsErr);
        throw new Error(`Gagal memasukkan set latihan: ${setsErr.message} (Code: ${setsErr.code})`);
      }
    }

    revalidatePath("/dashboard/kalender");
    revalidatePath("/dashboard/profil");
    revalidatePath("/dashboard");
  } catch (error: any) {
    console.error("Error in addExerciseWithSets Server Action:", error);
    throw error;
  }
}

// ─── Get sessions by month ───────────────────────────────────────────
export async function getSessionsByMonth(year: number, month: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const endDate = new Date(year, month, 0).toISOString().split("T")[0];

  const { data } = await supabase
    .from("workout_sessions")
    .select("id, date")
    .eq("user_id", user.id)
    .gte("date", startDate)
    .lte("date", endDate);

  return data ?? [];
}

export async function getSessionDetail(dateStr: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // 1. Resolve Active Program Text
  const [y, m, d] = dateStr.split("-");
  const dateObj = new Date(Number(y), Number(m) - 1, Number(d));
  const dayKey = getDayOfWeekKey(dateObj);

  const { data: activePrograms } = await supabase
    .from("user_programs")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .order("activated_at", { ascending: false });

  const activeProgramId = activePrograms && activePrograms.length > 0 ? activePrograms[0].program_id : null;
  let programText = "Rest";

  if (activeProgramId) {
    if (activeProgramId === "custom") {
      const { data: customSchedule } = await supabase
        .from("custom_schedule")
        .select("*")
        .eq("user_id", user.id)
        .eq("day_key", dayKey)
        .maybeSingle();

      if (customSchedule) {
        if (!customSchedule.is_rest) {
          programText = "Program Mandiri";
        } else {
          programText = "Rest (Mandiri)";
        }
      }
    } else {
      const prog = PROGRAMS.find(p => p.id === activeProgramId);
      if (prog) {
        const dayConfig = prog.schedule.find(s => s.dayKey === dayKey);
        if (dayConfig && !dayConfig.isRest) {
          programText = dayConfig.focus;
        } else {
          programText = `Rest (${prog.name})`;
        }
      }
    }
  }

  // 2. Fetch workout logs for the given date (ignoring placeholders)
  const { data: logs } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("user_id", user.id)
    .eq("logged_date", dateStr)
    .eq("is_program_placeholder", false)
    .order("created_at", { ascending: true });

  const workout_exercises = (logs || []).map(log => {
    const sets = (log.sets as any[]) ?? [];
    return {
      id: log.id,
      name: log.exercise_name,
      muscle_group: getMuscleGroup(log.exercise_name),
      exercise_sets: sets.map((s, idx) => ({
        id: `${log.id}-${idx}`,
        set_number: idx + 1,
        weight_kg: s.weight ? parseFloat(s.weight) : null,
        reps: s.reps ? parseInt(s.reps) : null,
      }))
    };
  });

  return {
    id: dateStr,
    date: dateStr,
    programText,
    workout_exercises
  };
}

// ─── Get profile stats ───────────────────────────────────────────────
export async function getProfileStats() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // Fetch all real workout logs
  const { data: logs } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_program_placeholder", false)
    .order("logged_date", { ascending: false });

  if (!logs) return null;

  // Group by logged_date
  const sessionsMap: Record<string, any[]> = {};
  for (const log of logs) {
    if (!sessionsMap[log.logged_date]) {
      sessionsMap[log.logged_date] = [];
    }
    sessionsMap[log.logged_date].push(log);
  }

  const uniqueDates = Object.keys(sessionsMap);
  const totalSesi = uniqueDates.length;
  let totalLatihan = 0;
  let totalVolume = 0;

  // Build the sessions array for the UI
  const sessions = uniqueDates.map(dateStr => {
    const dayLogs = sessionsMap[dateStr];
    totalLatihan += dayLogs.length;

    const workout_exercises = dayLogs.map(log => {
      const sets = (log.sets as any[]) ?? [];
      const exercise_sets = sets.map((s, i) => {
        const w = parseFloat(s.weight);
        const r = parseInt(s.reps);
        if (!isNaN(w) && !isNaN(r)) {
          totalVolume += w * r;
        }
        return {
          set_number: i + 1,
          weight_kg: isNaN(w) ? null : w,
          reps: isNaN(r) ? null : r,
        };
      });
      
      return {
        id: log.id,
        name: log.exercise_name,
        muscle_group: "Umum", // Or infer if needed
        exercise_sets
      };
    });

    return {
      id: dateStr, // Use date string as session ID
      date: dateStr,
      workout_exercises
    };
  });

  // Current month sessions
  const now = new Date();
  const bulanGym = sessions.filter(s => {
    const d = new Date(s.date);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;

  return { totalSesi, totalLatihan, totalVolume, bulanGym, sessions };
}

// ─── Update user display name ─────────────────────────────────────────
export async function updateDisplayName(name: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ data: { display_name: name } });
  if (error) throw error;
  revalidatePath("/dashboard/profil");
}
