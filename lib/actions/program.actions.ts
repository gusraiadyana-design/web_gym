"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { PROGRAMS, getDayOfWeekKey, formatDateToYYYYMMDD, DayKey } from "@/lib/programs";

export async function activateProgram(programId: string): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // 1. Deactivate previous programs
  await supabase
    .from("user_programs")
    .update({ is_active: false })
    .eq("user_id", user.id);

  // 2. Insert new active program
  const { error: insertErr } = await supabase
    .from("user_programs")
    .insert({
      user_id: user.id,
      program_id: programId,
      is_active: true,
      activated_at: new Date().toISOString()
    });

  if (insertErr) throw insertErr;

  // 3. Delete future placeholders (only placeholders!)
  const todayStr = formatDateToYYYYMMDD(new Date());
  await supabase
    .from("workout_logs")
    .delete()
    .eq("user_id", user.id)
    .eq("is_program_placeholder", true)
    .gte("logged_date", todayStr);

  // 4. Generate workout logs placeholders for 365 days (1 year)
  // Fetch custom schedule if programId is 'custom'
  let customDaysMap: Record<DayKey, { exercises: string[]; isRest: boolean }> | null = null;
  if (programId === "custom") {
    const { data: customSchedule } = await supabase
      .from("custom_schedule")
      .select("*")
      .eq("user_id", user.id);
    
    if (customSchedule) {
      customDaysMap = {} as any;
      customSchedule.forEach((row) => {
        customDaysMap![row.day_key as DayKey] = {
          exercises: row.exercises || [],
          isRest: row.is_rest || false
        };
      });
    }
  }

  const logsToInsert = [];
  const baseDate = new Date();
  
  for (let i = 0; i < 365; i++) {
    const currentDate = new Date(baseDate);
    currentDate.setDate(baseDate.getDate() + i);
    const dateStr = formatDateToYYYYMMDD(currentDate);
    const dayKey = getDayOfWeekKey(currentDate);

    let exercises: string[] = [];
    let isRest = false;

    if (programId === "custom") {
      if (customDaysMap && customDaysMap[dayKey]) {
        exercises = customDaysMap[dayKey].exercises;
        isRest = customDaysMap[dayKey].isRest;
      } else {
        isRest = true; // Default custom schedule if not set is rest
      }
    } else {
      const prog = PROGRAMS.find(p => p.id === programId);
      const dayConfig = prog?.schedule.find(s => s.dayKey === dayKey);
      if (dayConfig) {
        exercises = dayConfig.exercises;
        isRest = dayConfig.isRest;
      } else {
        isRest = true;
      }
    }

    if (!isRest && exercises.length > 0) {
      for (const exName of exercises) {
        logsToInsert.push({
          user_id: user.id,
          logged_date: dateStr,
          exercise_name: exName,
          sets: [],
          is_program_placeholder: true
        });
      }
    }
  }

  if (logsToInsert.length > 0) {
    const { error: logErr } = await supabase
      .from("workout_logs")
      .insert(logsToInsert);
    if (logErr) {
      console.error("Error inserting placeholders:", logErr);
    }
  }

  revalidatePath("/dashboard/program-latihan");
  revalidatePath("/dashboard");
}

export async function deactivateProgram(): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  await supabase
    .from("user_programs")
    .update({ is_active: false })
    .eq("user_id", user.id);

  // Delete future placeholders
  const todayStr = formatDateToYYYYMMDD(new Date());
  await supabase
    .from("workout_logs")
    .delete()
    .eq("user_id", user.id)
    .eq("is_program_placeholder", true)
    .gte("logged_date", todayStr);

  revalidatePath("/dashboard/program-latihan");
  revalidatePath("/dashboard");
}

export interface CustomScheduleDay {
  dayKey: DayKey;
  exercises: string[];
  isRest: boolean;
}

export async function saveCustomSchedule(schedule: CustomScheduleDay[]): Promise<void> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  // Delete previous custom schedule
  const { error: deleteErr } = await supabase
    .from("custom_schedule")
    .delete()
    .eq("user_id", user.id);

  if (deleteErr) throw deleteErr;

  // Insert new custom schedule
  const rows = schedule.map(day => ({
    user_id: user.id,
    day_key: day.dayKey,
    exercises: day.exercises,
    is_rest: day.isRest
  }));

  const { error: insertErr } = await supabase
    .from("custom_schedule")
    .insert(rows);

  if (insertErr) throw insertErr;

  revalidatePath("/dashboard/program-latihan/custom");
}
