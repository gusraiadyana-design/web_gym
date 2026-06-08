"use client";

import * as React from "react";
import { saveWorkoutLog, WorkoutSet } from "@/lib/actions/workout.actions";

interface WorkoutCardProps {
  date: string;
  exerciseName: string;
  muscleGroup: string;
  initialSets: WorkoutSet[];
  isPlaceholder: boolean;
}

export function WorkoutCard({
  date,
  exerciseName,
  muscleGroup,
  initialSets,
  isPlaceholder,
}: WorkoutCardProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [sets, setSets] = React.useState<WorkoutSet[]>(
    initialSets && initialSets.length > 0
      ? initialSets
      : [{ weight: "", reps: "" }]
  );
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(!isPlaceholder && initialSets && initialSets.length > 0);
  const [errorMsg, setErrorMsg] = React.useState("");

  const handleAddSet = () => {
    setSets((prev) => [...prev, { weight: "", reps: "" }]);
  };

  const handleRemoveSet = (index: number) => {
    setSets((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSetChange = (index: number, field: "weight" | "reps", value: string) => {
    setSets((prev) =>
      prev.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    try {
      // Validate inputs
      const validatedSets = sets.filter(s => s.weight.trim() !== "" && s.reps.trim() !== "");
      if (validatedSets.length === 0) {
        setErrorMsg("Harap isi berat dan repetisi minimal untuk 1 set.");
        setSaving(false);
        return;
      }

      await saveWorkoutLog(date, exerciseName, validatedSets);
      setSaved(true);
      setIsOpen(false);
      // Let parent/page revalidate
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Gagal menyimpan log: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Get muscle group icon emoji
  const getIcon = () => {
    switch (muscleGroup.toLowerCase()) {
      case "dada": return "🫁";
      case "punggung": return "🔙";
      case "kaki": return "🦵";
      case "core": return "⚡";
      case "lengan": return "💪";
      case "bahu": return "🛡️";
      default: return "🏋️";
    }
  };

  return (
    <div className={`rounded-2xl border transition-all duration-300 ${
      saved
        ? "bg-white dark:bg-[#052659]/10 border-emerald-100 dark:border-emerald-950/30"
        : "bg-white dark:bg-[#052659]/20 border-slate-100 dark:border-slate-800/40"
    }`}>
      {/* Header (Accordion Trigger) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 text-left transition-colors hover:bg-slate-50/50 dark:hover:bg-[#052659]/10 rounded-t-2xl"
      >
        <div className="flex items-center gap-3">
          <span className="text-xl bg-slate-50 dark:bg-[#021024]/60 p-2 rounded-xl">
            {getIcon()}
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {exerciseName}
            </h3>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider mt-0.5">
              {muscleGroup}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {saved ? (
            <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              ✓ Tercatat ({sets.length} Set)
            </span>
          ) : (
            <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/20 animate-pulse">
              Belum Dicatat
            </span>
          )}
          <span className="text-slate-400 dark:text-slate-500 font-bold transition-transform duration-300" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
            ▼
          </span>
        </div>
      </button>

      {/* Expandable Accordion Panel */}
      {isOpen && (
        <form onSubmit={handleSave} className="p-5 border-t border-slate-50 dark:border-slate-800/20 bg-slate-50/30 dark:bg-[#021024]/20 rounded-b-2xl space-y-4">
          {errorMsg && (
            <p className="text-xs font-semibold text-red-500 bg-red-500/10 p-2.5 rounded-lg border border-red-500/20">
              ⚠️ {errorMsg}
            </p>
          )}

          {/* Sets Inputs */}
          <div className="space-y-3">
            {sets.map((set, index) => (
              <div key={index} className="flex items-center gap-3 bg-white dark:bg-[#021024]/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/20">
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 w-12">
                  Set {index + 1}
                </span>

                {/* Weight Input */}
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="number"
                    step="any"
                    value={set.weight}
                    onChange={(e) => handleSetChange(index, "weight", e.target.value)}
                    placeholder="0"
                    required
                    className="w-full text-center py-2 px-2 rounded-lg border border-slate-200 dark:border-slate-700/60 bg-slate-50 dark:bg-[#021024]/30 text-sm font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#5483B3]"
                  />
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">kg</span>
                </div>

                <span className="text-slate-400 dark:text-slate-500 text-xs">×</span>

                {/* Reps Input */}
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="number"
                    value={set.reps}
                    onChange={(e) => handleSetChange(index, "reps", e.target.value)}
                    placeholder="0"
                    required
                    className="w-full text-center py-2 px-2 rounded-lg border border-slate-200 dark:border-slate-700/60 bg-slate-50 dark:bg-[#021024]/30 text-sm font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#5483B3]"
                  />
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">rep</span>
                </div>

                {/* Delete Button */}
                {sets.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSet(index)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 p-2 rounded-lg transition-colors flex-shrink-0"
                    title="Hapus set"
                  >
                    ❌
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={handleAddSet}
              className="text-xs font-bold text-[#5483B3] hover:text-[#5483B3]/80 dark:text-[#7DA0CA] dark:hover:text-[#7DA0CA]/80 flex items-center gap-1 bg-[#5483B3]/10 dark:bg-[#7DA0CA]/10 px-4 py-2 rounded-lg border border-[#5483B3]/20 dark:border-[#7DA0CA]/20 transition-all hover:scale-[1.01]"
            >
              ➕ Tambah Set
            </button>

            <button
              type="submit"
              disabled={saving}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold tracking-wide shadow transition-all ${
                saving
                  ? "bg-slate-100 dark:bg-[#052659]/30 text-slate-400 dark:text-slate-500 cursor-not-allowed border border-slate-200 dark:border-[#052659]/20"
                  : "bg-[#5483B3] hover:bg-[#5483B3]/90 text-white dark:bg-[#7DA0CA] dark:hover:bg-[#7DA0CA]/90 dark:text-[#021024] hover:scale-[1.02] active:scale-[0.98]"
              }`}
            >
              {saving ? "Menyimpan..." : "Simpan Log Set"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
