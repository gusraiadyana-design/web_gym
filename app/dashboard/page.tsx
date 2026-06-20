import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import styles from "./dashboard.module.css";
import { Playfair_Display } from "next/font/google";
import { ThemeToggle } from "@/components/theme-toggle";
import { WorkoutCard } from "@/components/workout-card";
import { PROGRAMS, getDayOfWeekKey, formatDateToYYYYMMDD, DayKey } from "@/lib/programs";
import { EXERCISES } from "@/lib/exercises";

const playfair = Playfair_Display({ subsets: ["latin"] });

// Helper to look up muscle group for any exercise name
function getMuscleGroup(name: string): string {
  for (const [group, list] of Object.entries(EXERCISES)) {
    if (list.some((ex) => ex.name.toLowerCase() === name.toLowerCase())) {
      return group;
    }
  }
  return "Core";
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return redirect("/login");

  const date = new Date();
  const days = ["MINGGU", "SENIN", "SELASA", "RABU", "KAMIS", "JUMAT", "SABTU"];
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];

  const dayName = days[date.getDay()];
  const dateNum = date.getDate();
  const monthName = months[date.getMonth()];
  const year = date.getFullYear();

  const todayStr = formatDateToYYYYMMDD(date);
  const dayKey = getDayOfWeekKey(date);

  // 1. Fetch today's workout logs
  const { data: todayLogs } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("user_id", user.id)
    .eq("logged_date", todayStr);

  const logs = todayLogs || [];

  // 2. Fetch active program
  const { data: activePrograms } = await supabase
    .from("user_programs")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .order("activated_at", { ascending: false });

  const activeProgram = activePrograms && activePrograms.length > 0 ? activePrograms[0] : null;
  const activeProgramId = activeProgram ? activeProgram.program_id : null;

  // 3. Determine display exercises
  let displayExercises: { name: string; sets: any[]; isPlaceholder: boolean; previousSets?: any[] }[] = [];
  let isRestDay = false;
  let activeProgramName = "";
  let programExercises: string[] = [];

  if (activeProgramId) {
    if (activeProgramId === "custom") {
      activeProgramName = "Program Kustom Mandiri";
      // Fetch custom schedule for today
      const { data: todayCustomSchedule } = await supabase
        .from("custom_schedule")
        .select("*")
        .eq("user_id", user.id)
        .eq("day_key", dayKey)
        .maybeSingle();

      if (todayCustomSchedule) {
        isRestDay = todayCustomSchedule.is_rest;
        if (!isRestDay && todayCustomSchedule.exercises) {
          programExercises = todayCustomSchedule.exercises;
        }
      } else {
        isRestDay = true; // Default to rest if not configured
      }
    } else {
      const prog = PROGRAMS.find(p => p.id === activeProgramId);
      activeProgramName = prog?.name || "Program Latihan";
      const dayConfig = prog?.schedule.find(s => s.dayKey === dayKey);
      if (dayConfig) {
        isRestDay = dayConfig.isRest;
        if (!isRestDay && dayConfig.exercises) {
          programExercises = dayConfig.exercises;
        }
      } else {
        isRestDay = true;
      }
    }
  }

  // Merge program exercises with logs
  const allExercisesToDisplay = Array.from(new Set([...programExercises, ...logs.map(l => l.exercise_name)]));
  const lastLogsMap = new Map<string, any[]>();

  if (allExercisesToDisplay.length > 0) {
    await Promise.all(allExercisesToDisplay.map(async (exName) => {
      const { data } = await supabase
        .from("workout_logs")
        .select("sets")
        .eq("user_id", user.id)
        .eq("exercise_name", exName)
        .eq("is_program_placeholder", false)
        .lt("logged_date", todayStr)
        .order("logged_date", { ascending: false })
        .limit(1);
      if (data && data.length > 0 && data[0].sets) {
        lastLogsMap.set(exName, data[0].sets);
      }
    }));
  }

  if (programExercises.length > 0) {
    programExercises.forEach(exName => {
      const existingLog = logs.find(log => log.exercise_name === exName);
      if (existingLog) {
        displayExercises.push({
          name: existingLog.exercise_name,
          sets: existingLog.sets || [],
          isPlaceholder: existingLog.is_program_placeholder,
          previousSets: lastLogsMap.get(exName) || []
        });
      } else {
        displayExercises.push({
          name: exName,
          sets: lastLogsMap.get(exName) || [],
          isPlaceholder: true,
          previousSets: lastLogsMap.get(exName) || []
        });
      }
    });

    // Add any logs that are not in the program
    logs.forEach(log => {
      if (!programExercises.includes(log.exercise_name)) {
        displayExercises.push({
          name: log.exercise_name,
          sets: log.sets || [],
          isPlaceholder: log.is_program_placeholder,
          previousSets: lastLogsMap.get(log.exercise_name) || []
        });
      }
    });
  } else if (logs.length > 0) {
    // If no active program for today (e.g. rest day) but there are logs, show them
    displayExercises = logs.map(log => ({
      name: log.exercise_name,
      sets: log.sets || [],
      isPlaceholder: log.is_program_placeholder,
      previousSets: lastLogsMap.get(log.exercise_name) || []
    }));
  }

  // 4. Calculate Stats
  // Latihan dicatat = actual logged exercises for today (where is_program_placeholder is false or sets are not empty)
  const loggedExercisesCount = logs.filter(log => !log.is_program_placeholder && log.sets && log.sets.length > 0).length;

  // Total Sesi = unique dates where workout logs have actual logged exercises
  const { data: uniqueDatesData } = await supabase
    .from("workout_logs")
    .select("logged_date")
    .eq("user_id", user.id)
    .eq("is_program_placeholder", false);

  const uniqueDates = new Set(uniqueDatesData?.map(d => d.logged_date) || []);
  const totalSesi = uniqueDates.size;

  // Volume Hari Ini = sum of weight * reps for today's logs
  let volumeHariIni = 0;
  logs.forEach(log => {
    if (!log.is_program_placeholder && log.sets) {
      log.sets.forEach((s: any) => {
        const w = parseFloat(s.weight);
        const r = parseInt(s.reps);
        if (!isNaN(w) && !isNaN(r)) {
          volumeHariIni += w * r;
        }
      });
    }
  });

  return (
    <main className={styles.mainContent}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div>
            <h2 className={`${styles.welcomeTitle} ${playfair.className}`}>
              Selamat Datang
            </h2>
            <p className={styles.welcomeSubtitle}>
              Pantau dan catat latihan harian Anda secara real-time.
            </p>
          </div>
        </div>
        <div className={styles.headerDivider} />
      </header>

      {/* Stats Row */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <span className={styles.statValue}>{loggedExercisesCount}</span>
          <span className={styles.statLabel}>Latihan Dicatat</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statValue}>{totalSesi}</span>
          <span className={styles.statLabel}>Total Sesi Latihan</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statValue}>
            {volumeHariIni > 0 ? `${volumeHariIni.toLocaleString("id")} kg` : "—"}
          </span>
          <span className={styles.statLabel}>Volume Hari Ini</span>
        </div>
      </div>

      {/* Grid: Date + Training List */}
      <div className={styles.grid}>
        <div className={styles.dateCard}>
          <span className={styles.dateCardDay}>{dayName}</span>
          <span className={`${styles.dateCardNumber} ${playfair.className}`}>
            {dateNum}
          </span>
          <span className={styles.dateCardMonth}>{monthName}</span>
          <span className={styles.dateCardYear}>{year}</span>
        </div>

        <div className={styles.trainingCard}>
          <div className="flex justify-between items-center mb-6">
            <span className={styles.trainingCardHeader}>Latihan Hari Ini</span>
            {activeProgramId && (
              <span className="px-3 py-1 text-[10px] font-bold rounded-full bg-[#5483B3]/10 dark:bg-[#7DA0CA]/10 text-[#5483B3] dark:text-[#7DA0CA] border border-[#5483B3]/25 dark:border-[#7DA0CA]/25">
                ⚡ {activeProgramName}
              </span>
            )}
          </div>

          {/* Render Workout Cards / Fallbacks */}
          {displayExercises.length > 0 ? (
            <div className="flex flex-col gap-4">
              {displayExercises.map((ex, index) => (
                <WorkoutCard
                  key={index}
                  date={todayStr}
                  exerciseName={ex.name}
                  muscleGroup={getMuscleGroup(ex.name)}
                  initialSets={ex.sets}
                  isPlaceholder={ex.isPlaceholder}
                  previousSets={ex.previousSets}
                />
              ))}
            </div>
          ) : isRestDay ? (
            <div className={styles.trainingCardContent}>
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-[#021024]/60 flex items-center justify-center text-3xl mb-4">
                💤
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 font-heading">
                Hari Pemulihan (Rest Day)
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mt-1">
                Tidak ada latihan dijadwalkan untuk hari ini. Berikan tubuh Anda waktu untuk memulihkan tenaga!
              </p>
            </div>
          ) : (
            <div className={styles.trainingCardContent}>
              <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-[#021024]/60 flex items-center justify-center text-3xl mb-4">
                🏋️
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 font-heading">
                Tidak ada latihan dijadwalkan
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 max-w-sm mt-1 mb-4">
                Belum ada latihan atau program aktif untuk hari ini.
              </p>
              <a
                href="/dashboard/program-latihan"
                className="px-5 py-2.5 bg-gradient-to-r from-[#5483B3] to-[#7DA0CA] hover:from-[#5483B3]/90 hover:to-[#7DA0CA]/90 text-white dark:text-[#021024] rounded-xl text-xs font-bold tracking-wide shadow-md transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Pilih Program Latihan
              </a>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
