"use client";

import * as React from "react";
import { saveWorkoutLog, WorkoutSet } from "@/lib/actions/workout.actions";

interface WorkoutCardProps {
  date: string;
  exerciseName: string;
  muscleGroup: string;
  initialSets: WorkoutSet[];
  isPlaceholder: boolean;
  previousSets?: WorkoutSet[];
}

export function WorkoutCard({
  date,
  exerciseName,
  muscleGroup,
  initialSets,
  isPlaceholder,
  previousSets,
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

  const handleIncrement = (index: number, field: "weight" | "reps", step: number) => {
    setSets((prev) =>
      prev.map((s, i) => {
        if (i === index) {
          const currentVal = parseFloat(s[field] || "0");
          const newVal = Math.max(0, currentVal + step); // Prevent negative
          // format to remove trailing .0
          const formattedVal = newVal % 1 === 0 ? newVal.toString() : newVal.toFixed(1);
          return { ...s, [field]: formattedVal };
        }
        return s;
      })
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    try {
      // Validate inputs
      const validatedSets = sets.filter(s => s.weight.toString().trim() !== "" && s.reps.toString().trim() !== "");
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

  const totalVolume = sets.reduce((acc, s) => {
    const w = parseFloat(s.weight as string);
    const r = parseFloat(s.reps as string);
    if (!isNaN(w) && !isNaN(r)) return acc + (w * r);
    return acc;
  }, 0);

  const bestSet = sets.reduce((best, s) => {
    const w = parseFloat(s.weight as string);
    const r = parseFloat(s.reps as string);
    if (!isNaN(w) && !isNaN(r)) {
      if (w > best.weight) return { weight: w, reps: r };
      if (w === best.weight && r > best.reps) return { weight: w, reps: r };
    }
    return best;
  }, { weight: 0, reps: 0 });

  const historySets = previousSets && previousSets.length > 0 
    ? previousSets 
    : (isPlaceholder && initialSets && initialSets.length > 0 ? initialSets : null);

  return (
    <div className={`rounded-2xl border transition-all duration-300 ${
      saved
        ? "bg-white dark:bg-[#061831] border-emerald-100 dark:border-emerald-950/30"
        : "bg-white dark:bg-[#0A192F] border-slate-100 dark:border-slate-800/40"
    }`}>
      {/* Header (Accordion Trigger) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 text-left transition-colors hover:bg-slate-50/50 dark:hover:bg-[#021024]/40 rounded-t-2xl"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 flex items-center justify-center bg-slate-50 dark:bg-[#112240] rounded-xl border border-slate-100 dark:border-slate-800/50 text-2xl shadow-sm">
            {getIcon()}
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {exerciseName}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider mt-1">
              {bestSet.weight > 0 ? `${bestSet.reps}x${bestSet.weight}kg` : muscleGroup}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-2">
            {saved ? (
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                Sudah Dicatat
              </span>
            ) : (
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
                Belum Dicatat
              </span>
            )}
            <span className="text-slate-400 dark:text-slate-500 text-xs transition-transform duration-300" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
              ▼
            </span>
          </div>
          {totalVolume > 0 && (
            <span className="px-2.5 py-1 text-xs font-bold rounded-xl bg-slate-100 dark:bg-[#112240] text-slate-700 dark:text-[#C1E8FF]">
              {totalVolume} kg
            </span>
          )}
        </div>
      </button>

      {/* Expandable Accordion Panel */}
      {isOpen && (
        <div className="p-5 border-t border-slate-50 dark:border-slate-800/40 bg-slate-50/30 dark:bg-[#0A192F] rounded-b-2xl space-y-5">
          
          {/* Latihan Sebelumnya Section */}
          {historySets && (
            <div className="bg-slate-100 dark:bg-[#0B1526] p-4 rounded-2xl border border-slate-200 dark:border-[#1A2C4D]">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-slate-500 dark:text-slate-400 text-sm">⏱️</span>
                <span className="text-xs font-bold tracking-widest text-slate-500 dark:text-slate-400 uppercase">
                  Latihan Sebelumnya
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {historySets.map((s, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-sm">
                    <span className="w-6 h-6 rounded-full bg-slate-200 dark:bg-[#1A2C4D] flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-[#88A4C4]">
                      {idx + 1}
                    </span>
                    <span className="text-slate-500 dark:text-[#88A4C4]">Set {idx + 1}:</span>
                    <span className="font-bold text-slate-800 dark:text-white">{s.weight}kg</span>
                    <span className="text-slate-400 dark:text-slate-600">×</span>
                    <span className="font-bold text-slate-800 dark:text-white">{s.reps} rep</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            {errorMsg && (
              <p className="text-xs font-semibold text-red-500 bg-red-500/10 p-2.5 rounded-lg border border-red-500/20">
                ⚠️ {errorMsg}
              </p>
            )}

            {/* Sets Inputs */}
            <div className="space-y-3">
              {sets.map((set, index) => (
                <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-white dark:bg-[#0B1526] p-4 rounded-2xl border border-slate-100 dark:border-[#1A2C4D]">
                  <div className="flex items-center justify-between w-full sm:w-auto mb-1 sm:mb-0">
                    <span className="text-sm font-bold text-slate-800 dark:text-[#C1E8FF] w-12 text-left">
                      Set {index + 1}
                    </span>
                    {/* Delete Button (Mobile) */}
                    <button
                      type="button"
                      onClick={() => { if(sets.length > 1) handleRemoveSet(index); }}
                      className={`sm:hidden p-1.5 rounded-lg transition-colors ${sets.length > 1 ? 'text-red-400 hover:bg-red-500/10' : 'text-slate-300 dark:text-slate-700 cursor-not-allowed'}`}
                      disabled={sets.length <= 1}
                      title="Hapus set"
                    >
                      🗑️
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row w-full items-center gap-3">
                    {/* Weight Input Container */}
                    <div className="w-full sm:flex-1 flex items-center bg-slate-50 dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-slate-700/60 p-1.5 focus-within:border-[#5483B3] transition-colors">
                      <button type="button" onClick={() => handleIncrement(index, "weight", -1)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-[#0A192F] text-slate-500 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold shadow-sm flex-shrink-0">
                        -
                      </button>
                      <input
                        type="number"
                        step="any"
                        value={set.weight}
                        onChange={(e) => handleSetChange(index, "weight", e.target.value)}
                        placeholder="0"
                        required
                        className="w-full min-w-[30px] text-center bg-transparent text-base font-bold text-slate-800 dark:text-white focus:outline-none"
                      />
                      <div className="flex items-center gap-1.5 pr-1 flex-shrink-0">
                        <button type="button" onClick={() => handleIncrement(index, "weight", 1)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-[#0A192F] text-slate-500 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold shadow-sm">
                          +
                        </button>
                        <span className="text-xs font-semibold text-slate-500 dark:text-[#88A4C4] w-[18px]">kg</span>
                      </div>
                    </div>

                    <span className="hidden sm:block text-slate-400 dark:text-slate-600 text-sm font-bold">×</span>

                    {/* Reps Input Container */}
                    <div className="w-full sm:flex-1 flex items-center bg-slate-50 dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-slate-700/60 p-1.5 focus-within:border-[#5483B3] transition-colors">
                      <button type="button" onClick={() => handleIncrement(index, "reps", -1)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-[#0A192F] text-slate-500 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold shadow-sm flex-shrink-0">
                        -
                      </button>
                      <input
                        type="number"
                        value={set.reps}
                        onChange={(e) => handleSetChange(index, "reps", e.target.value)}
                        placeholder="0"
                        required
                        className="w-full min-w-[30px] text-center bg-transparent text-base font-bold text-slate-800 dark:text-white focus:outline-none"
                      />
                      <div className="flex items-center gap-1.5 pr-1 flex-shrink-0">
                        <button type="button" onClick={() => handleIncrement(index, "reps", 1)} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white dark:bg-[#0A192F] text-slate-500 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold shadow-sm">
                          +
                        </button>
                        <span className="text-xs font-semibold text-slate-500 dark:text-[#88A4C4] w-[18px]">rep</span>
                      </div>
                    </div>

                    {/* Delete Button (Desktop) */}
                    <button
                      type="button"
                      onClick={() => { if(sets.length > 1) handleRemoveSet(index); }}
                      className={`hidden sm:flex w-8 h-8 items-center justify-center rounded-lg transition-colors flex-shrink-0 ${sets.length > 1 ? 'text-red-400 hover:bg-red-500/20' : 'text-slate-300 dark:text-slate-700 cursor-not-allowed'}`}
                      disabled={sets.length <= 1}
                      title="Hapus set"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
              <button
                type="button"
                onClick={handleAddSet}
                className="w-full py-3.5 rounded-xl text-sm font-bold border border-slate-200 dark:border-[#1A2C4D] bg-white dark:bg-[#112240] text-slate-700 dark:text-[#88A4C4] hover:bg-slate-50 dark:hover:bg-[#1A2C4D] transition-all"
              >
                + Tambah Set
              </button>

              <button
                type="submit"
                disabled={saving}
                className={`w-full py-3.5 rounded-xl text-sm font-bold shadow-sm transition-all ${
                  saving
                    ? "bg-slate-200 dark:bg-[#052659]/30 text-slate-400 dark:text-slate-500 cursor-not-allowed border border-slate-200 dark:border-[#052659]/20"
                    : "bg-[#91B5E5] hover:bg-[#A3C3ED] text-[#0A192F] dark:bg-[#91B5E5] dark:hover:bg-[#A3C3ED] dark:text-[#0A192F] hover:scale-[1.01]"
                }`}
              >
                {saving ? "Menyimpan..." : "✓ Simpan Log Set"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
