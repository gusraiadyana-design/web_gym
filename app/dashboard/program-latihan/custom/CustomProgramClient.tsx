"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { DayKey, DAYS_FULL_NAMES, DAYS_SHORT_NAMES, DAYS_ORDER } from "@/lib/programs";
import { EXERCISES, MUSCLE_GROUPS, MuscleGroup } from "@/lib/exercises";
import { saveCustomSchedule, activateProgram } from "@/lib/actions/program.actions";

interface CustomScheduleDay {
  dayKey: DayKey;
  exercises: string[];
  isRest: boolean;
}

interface CustomProgramClientProps {
  initialSchedule: CustomScheduleDay[];
}

export function CustomProgramClient({ initialSchedule }: CustomProgramClientProps) {
  const router = useRouter();
  const [schedule, setSchedule] = React.useState<CustomScheduleDay[]>(initialSchedule);
  const [activeDay, setActiveDay] = React.useState<DayKey>("Mon");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeCategory, setActiveCategory] = React.useState<MuscleGroup | "All">("All");
  const [saving, setSaving] = React.useState(false);
  const [successMsg, setSuccessMsg] = React.useState("");

  const currentDayData = schedule.find((d) => d.dayKey === activeDay) || {
    dayKey: activeDay,
    exercises: [],
    isRest: true,
  };

  // Toggle rest day
  const handleToggleRest = (checked: boolean) => {
    setSchedule((prev) =>
      prev.map((d) =>
        d.dayKey === activeDay ? { ...d, isRest: checked, exercises: checked ? [] : d.exercises } : d
      )
    );
  };

  // Add or remove exercise
  const handleToggleExercise = (exerciseName: string) => {
    if (currentDayData.isRest) return;

    setSchedule((prev) =>
      prev.map((d) => {
        if (d.dayKey !== activeDay) return d;
        const exists = d.exercises.includes(exerciseName);
        const newExercises = exists
          ? d.exercises.filter((name) => name !== exerciseName)
          : [...d.exercises, exerciseName];
        return { ...d, exercises: newExercises };
      })
    );
  };

  // Filter exercises
  const filteredExercises = React.useMemo(() => {
    let result: { name: string; icon: string; category: MuscleGroup }[] = [];

    // Flatten all categories with their label
    Object.entries(EXERCISES).forEach(([category, list]) => {
      list.forEach((ex) => {
        result.push({ ...ex, category: category as MuscleGroup });
      });
    });

    // Apply category filter
    if (activeCategory !== "All") {
      result = result.filter((ex) => ex.category === activeCategory);
    }

    // Apply search query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      result = result.filter((ex) => ex.name.toLowerCase().includes(query));
    }

    return result;
  }, [searchQuery, activeCategory]);

  const handleSaveAndActivate = async () => {
    setSaving(true);
    setSuccessMsg("");
    try {
      // 1. Save schedule
      await saveCustomSchedule(schedule);
      // 2. Activate program
      await activateProgram("custom");
      setSuccessMsg("Program Custom berhasil disimpan dan diaktifkan!");
      setTimeout(() => {
        router.push("/dashboard/program-latihan");
        router.refresh();
      }, 1000);
    } catch (err: any) {
      console.error(err);
      alert("Gagal mengaktifkan program custom: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 7-Day Tabs */}
      <div className="flex overflow-x-auto pb-2 border-b border-slate-100 dark:border-slate-800/40 gap-2 scrollbar-none">
        {DAYS_ORDER.map((dayKey) => {
          const isSelected = activeDay === dayKey;
          const dayData = schedule.find((d) => d.dayKey === dayKey);
          const isRest = dayData ? dayData.isRest : true;
          const exercisesCount = dayData ? dayData.exercises.length : 0;

          return (
            <button
              key={dayKey}
              onClick={() => setActiveDay(dayKey)}
              className={`flex-shrink-0 flex flex-col items-center py-3 px-4 rounded-xl transition-all ${
                isSelected
                  ? "bg-[#5483B3] text-white dark:bg-[#7DA0CA] dark:text-[#021024] font-bold shadow-md scale-[1.02]"
                  : "bg-white hover:bg-slate-50 dark:bg-[#052659]/10 dark:hover:bg-[#052659]/20 text-slate-700 dark:text-[#C1E8FF] border border-slate-100 dark:border-slate-800/20"
              }`}
            >
              <span className="text-xs uppercase tracking-wider text-opacity-80">
                {DAYS_SHORT_NAMES[dayKey]}
              </span>
              <span className="text-[10px] mt-1 font-normal opacity-90">
                {isRest ? "💤 Istirahat" : `🔥 ${exercisesCount} Latihan`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Workspace for Active Day */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Summary and Options */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-[#052659]/20 border border-slate-100 dark:border-slate-800/30 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2 font-heading">
              Pengaturan Hari {DAYS_FULL_NAMES[activeDay]}
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">
              Konfigurasikan apakah hari ini adalah hari latihan atau istirahat.
            </p>

            {/* Rest Day Switch */}
            <label className="flex items-center gap-3 p-4 rounded-xl border border-slate-100 dark:border-slate-800/40 bg-slate-50 dark:bg-[#021024]/40 cursor-pointer transition-all hover:bg-slate-100 dark:hover:bg-[#021024]/60">
              <input
                type="checkbox"
                checked={currentDayData.isRest}
                onChange={(e) => handleToggleRest(e.target.checked)}
                className="w-5 h-5 rounded text-[#5483B3] border-slate-300 focus:ring-[#5483B3] dark:bg-[#021024] dark:border-slate-700"
              />
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Hari Istirahat
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                  Tandai sebagai hari pemulihan tanpa latihan.
                </p>
              </div>
            </label>

            {/* List of Exercises for Today */}
            {!currentDayData.isRest && (
              <div className="mt-6 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Latihan Terpilih ({currentDayData.exercises.length})
                </p>
                {currentDayData.exercises.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {currentDayData.exercises.map((name, index) => {
                      // Find icon
                      let icon = "🏋️";
                      Object.values(EXERCISES).forEach((list) => {
                        const found = list.find((e) => e.name === name);
                        if (found) icon = found.icon;
                      });

                      return (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-[#052659]/30 bg-white dark:bg-[#052659]/10 text-sm font-medium"
                        >
                          <span className="flex items-center gap-2">
                            <span>{icon}</span>
                            <span className="text-slate-800 dark:text-slate-200">{name}</span>
                          </span>
                          <button
                            onClick={() => handleToggleExercise(name)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 p-1.5 rounded-lg transition-colors"
                            title="Hapus latihan"
                          >
                            ❌
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 dark:text-slate-500 italic mt-2">
                    Belum ada latihan terpilih. Silakan pilih latihan di sebelah kanan.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Exercise Picker */}
        <div className="lg:col-span-8">
          <div className={`bg-white dark:bg-[#052659]/20 border border-slate-100 dark:border-slate-800/30 rounded-2xl p-6 shadow-sm transition-opacity duration-300 ${
            currentDayData.isRest ? "opacity-40 pointer-events-none" : "opacity-100"
          }`}>
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2 font-heading">
                Pilih Latihan
              </h2>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Pilih latihan yang ingin Anda lakukan di hari {DAYS_FULL_NAMES[activeDay]}.
              </p>
            </div>

            {/* Search and Filters */}
            <div className="space-y-4 mb-6">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama latihan (misal: Bench Press)..."
                disabled={currentDayData.isRest}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50 dark:bg-[#021024]/40 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-[#5483B3] focus:ring-1 focus:ring-[#5483B3] transition-all"
              />

              {/* Category Chips */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveCategory("All")}
                  disabled={currentDayData.isRest}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
                    activeCategory === "All"
                      ? "bg-[#5483B3] text-white dark:bg-[#7DA0CA] dark:text-[#021024]"
                      : "bg-slate-50 dark:bg-[#021024]/40 hover:bg-slate-100 dark:hover:bg-[#021024]/80 text-slate-600 dark:text-[#C1E8FF] border border-slate-100 dark:border-slate-800/20"
                  }`}
                >
                  Semua
                </button>
                {MUSCLE_GROUPS.map((grp) => (
                  <button
                    key={grp.key}
                    onClick={() => setActiveCategory(grp.key)}
                    disabled={currentDayData.isRest}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 ${
                      activeCategory === grp.key
                        ? "bg-[#5483B3] text-white dark:bg-[#7DA0CA] dark:text-[#021024]"
                        : "bg-slate-50 dark:bg-[#021024]/40 hover:bg-slate-100 dark:hover:bg-[#021024]/80 text-slate-600 dark:text-[#C1E8FF] border border-slate-100 dark:border-slate-800/20"
                    }`}
                  >
                    <span>{grp.icon}</span>
                    {grp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid of Exercises */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[360px] overflow-y-auto pr-1">
              {filteredExercises.length > 0 ? (
                filteredExercises.map((ex) => {
                  const isSelected = currentDayData.exercises.includes(ex.name);

                  return (
                    <button
                      key={ex.name}
                      onClick={() => handleToggleExercise(ex.name)}
                      disabled={currentDayData.isRest}
                      className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all ${
                        isSelected
                          ? "bg-[#5483B3]/10 dark:bg-[#7DA0CA]/10 border-[#5483B3] dark:border-[#7DA0CA] ring-1 ring-[#5483B3] dark:ring-[#7DA0CA]"
                          : "bg-white hover:bg-slate-50 dark:bg-[#021024]/20 dark:hover:bg-[#021024]/60 border-slate-150 dark:border-slate-800/30"
                      }`}
                    >
                      <span className="text-xl flex-shrink-0 bg-slate-50 dark:bg-[#021024]/60 p-1.5 rounded-lg">
                        {ex.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                          {ex.name}
                        </p>
                        <p className="text-[9px] text-slate-400 dark:text-slate-500 font-medium">
                          {ex.category}
                        </p>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="col-span-full py-8 text-center text-xs text-slate-400 dark:text-slate-500 italic">
                  Tidak menemukan latihan yang cocok dengan pencarian Anda.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer / Submit Area */}
      <div className="pt-6 border-t border-slate-100 dark:border-slate-800/40 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pastikan Anda telah menyusun jadwal lengkap untuk seluruh 7 hari seminggu.
          </p>
          {successMsg && (
            <p className="text-xs font-bold text-emerald-500 dark:text-emerald-400 mt-1">
              ✅ {successMsg}
            </p>
          )}
        </div>
        <button
          onClick={handleSaveAndActivate}
          disabled={saving || schedule.every((d) => d.isRest)}
          className={`w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-bold tracking-wide shadow-md transition-all ${
            saving || schedule.every((d) => d.isRest)
              ? "bg-slate-100 dark:bg-[#052659]/30 text-slate-400 dark:text-slate-500 cursor-not-allowed border border-slate-200 dark:border-[#052659]/20"
              : "bg-gradient-to-r from-[#5483B3] to-[#7DA0CA] hover:from-[#5483B3]/90 hover:to-[#7DA0CA]/90 text-white dark:text-[#021024] hover:scale-[1.02] active:scale-[0.98]"
          }`}
        >
          {saving ? "Menyimpan & Mengaktifkan..." : "Aktifkan Program Kustom Mandiri"}
        </button>
      </div>
    </div>
  );
}
