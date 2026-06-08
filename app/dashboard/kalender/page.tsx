"use client";

import * as React from "react";
import { Playfair_Display } from "next/font/google";
import { MUSCLE_GROUPS, EXERCISES, MuscleGroup } from "@/lib/exercises";
import { getSessionDetail } from "@/app/actions/workout";
import { saveWorkoutLog } from "@/lib/actions/workout.actions";
import { ThemeToggle } from "@/components/theme-toggle";
import styles from "./kalender.module.css";

const playfair = Playfair_Display({ subsets: ["latin"] });

const DAY_NAMES = ["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"];
const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const DAY_FULL = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

interface SetInput { weight: string; reps: string }

export default function KalenderPage() {
  const today = new Date();
  const [viewYear, setViewYear] = React.useState(today.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(today.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = React.useState<Date>(today);
  // dates with sessions (set of "YYYY-MM-DD")
  const [sessionDates, setSessionDates] = React.useState<Set<string>>(new Set());
  const [sessionDetail, setSessionDetail] = React.useState<any>(null);
  const [loadingSession, setLoadingSession] = React.useState(false);

  // Modal state
  const [showModal, setShowModal] = React.useState(false);
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [selectedGroup, setSelectedGroup] = React.useState<MuscleGroup | null>(null);
  const [selectedExercises, setSelectedExercises] = React.useState<string[]>([]);
  const [currentExerciseIdx, setCurrentExerciseIdx] = React.useState(0);
  const [setsMap, setSetsMap] = React.useState<Record<string, SetInput[]>>({});
  const [saving, setSaving] = React.useState(false);
  const [successMsg, setSuccessMsg] = React.useState("");
  const [errorMsg, setErrorMsg] = React.useState("");

  // Fetch session dates for current month
  React.useEffect(() => {
    fetchSessionDates(viewYear, viewMonth);
  }, [viewYear, viewMonth]);

  // Fetch session detail for selected date
  React.useEffect(() => {
    const fetchSession = async () => {
      setLoadingSession(true);
      try {
        const dateStr = formatDate(selectedDate);
        const detail = await getSessionDetail(dateStr);
        setSessionDetail(detail);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingSession(false);
      }
    };
    fetchSession();
  }, [selectedDate]);

  async function fetchSessionDates(year: number, month: number) {
    const res = await fetch(`/api/sessions?year=${year}&month=${month + 1}`);
    if (res.ok) {
      const data: string[] = await res.json();
      setSessionDates(new Set(data));
    }
  }

  // Calendar grid computation
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // Pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  };

  const formatDate = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  const isToday = (day: number) =>
    day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();

  const isSelected = (day: number) =>
    day === selectedDate.getDate() &&
    viewMonth === selectedDate.getMonth() &&
    viewYear === selectedDate.getFullYear();

  const hasSession = (day: number) => {
    const key = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return sessionDates.has(key);
  };

  // ── Modal helpers ───────────────────────────────────────────────
  function openModal() {
    setStep(1);
    setSelectedGroup(null);
    setSelectedExercises([]);
    setCurrentExerciseIdx(0);
    setSetsMap({});
    setSuccessMsg("");
    setErrorMsg("");
    setShowModal(true);
  }

  function addSet(exerciseName: string) {
    setSetsMap(prev => ({
      ...prev,
      [exerciseName]: [...(prev[exerciseName] ?? []), { weight: "", reps: "" }],
    }));
  }

  function removeSet(exerciseName: string, idx: number) {
    setSetsMap(prev => {
      const updated = [...(prev[exerciseName] ?? [])];
      updated.splice(idx, 1);
      return { ...prev, [exerciseName]: updated };
    });
  }

  function updateSet(exerciseName: string, idx: number, field: "weight" | "reps", val: string) {
    setSetsMap(prev => {
      const updated = [...(prev[exerciseName] ?? [])];
      updated[idx] = { ...updated[idx], [field]: val };
      return { ...prev, [exerciseName]: updated };
    });
  }

  function toggleExercise(name: string) {
    setSelectedExercises(prev =>
      prev.includes(name) ? prev.filter(e => e !== name) : [...prev, name]
    );
  }

  async function handleSave() {
    if (!selectedGroup || selectedExercises.length === 0) return;
    setSaving(true);
    setErrorMsg("");
    try {
      const dateStr = formatDate(selectedDate);
      for (const name of selectedExercises) {
        const sets = (setsMap[name] ?? []).map(s => ({
          weight: s.weight || "",
          reps: s.reps || "",
        }));
        await saveWorkoutLog(dateStr, name, sets);
      }
      setSuccessMsg(`${selectedExercises.length} latihan berhasil ditambahkan!`);
      setShowModal(false);
      fetchSessionDates(viewYear, viewMonth);
      // Refresh the session detail for the current selected date
      const newDetail = await getSessionDetail(dateStr);
      setSessionDetail(newDetail);
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e?.message || "Terjadi kesalahan saat menyimpan latihan.");
    } finally {
      setSaving(false);
    }
  }

  // formatted selected date string
  const selDayName = DAY_FULL[selectedDate.getDay()];
  const selDateNum = selectedDate.getDate();
  const selMonthName = MONTH_NAMES[selectedDate.getMonth()];
  const selYear = selectedDate.getFullYear();

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  return (
    <main className={styles.main}>
      {/* ── Header ── */}
      <header className={styles.header}>
        <div>
          <h2 className={`${styles.pageTitle} ${playfair.className}`}>Kalender Latihan</h2>
          <p className={styles.pageSubtitle}>Rencanakan dan catat sesi gym kamu</p>
        </div>
        <ThemeToggle showText={false} />
      </header>
      <div className={styles.divider} />

      {successMsg && (
        <div className={styles.successBanner}>{successMsg}</div>
      )}

      <div className={styles.body}>
        {/* ── Calendar ── */}
        <div className={styles.calendarWrapper}>
          {/* Month nav */}
          <div className={styles.monthNav}>
            <h3 className={`${styles.monthTitle} ${playfair.className}`}>
              {MONTH_NAMES[viewMonth]} {viewYear}
            </h3>
            <div className={styles.navBtns}>
              <button className={styles.navBtn} onClick={prevMonth}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><polyline points="15 18 9 12 15 6" /></svg>
              </button>
              <button className={styles.navBtn} onClick={nextMonth}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" width="16" height="16"><polyline points="9 18 15 12 9 6" /></svg>
              </button>
            </div>
          </div>

          {/* Day headers */}
          <div className={styles.dayHeaders}>
            {DAY_NAMES.map(d => <span key={d} className={styles.dayHeader}>{d}</span>)}
          </div>

          {/* Calendar grid */}
          <div className={styles.grid}>
            {weeks.map((week, wi) => (
              <div key={wi} className={styles.week}>
                {week.map((day, di) => {
                  if (!day) return <div key={di} className={styles.emptyCell} />;
                  return (
                    <button
                      key={di}
                      className={`${styles.dayCell} ${isToday(day) ? styles.today : ""} ${isSelected(day) ? styles.selected : ""}`}
                      onClick={() => setSelectedDate(new Date(viewYear, viewMonth, day))}
                    >
                      <span className={styles.dayNum}>{day}</span>
                      {hasSession(day) && <span className={styles.dot} />}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* ── Right Panel ── */}
        <div className={styles.sidePanel}>
          <div className={styles.selectedDateCard}>
            <p className={styles.selectedDateLabel}>
              {selDayName}, {selDateNum} {selMonthName} {selYear}
            </p>
            
            {/* Program Capsule */}
            <div className={styles.programCapsule}>
              <svg
                className={styles.programIcon}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              <span className={styles.programText}>
                Program: {loadingSession ? "Memuat..." : (sessionDetail?.programText || "Tidak ada program")}
              </span>
            </div>

            <div className="mt-6 mb-4">
              <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 font-heading">Latihan Hari Ini</h4>
            </div>

            {loadingSession ? (
               <p className="text-sm text-slate-500 mb-6 text-center">Memuat data latihan...</p>
            ) : sessionDetail && sessionDetail.workout_exercises && sessionDetail.workout_exercises.length > 0 ? (
               <div className="flex flex-col gap-4 mb-6">
                 {sessionDetail.workout_exercises.map((ex: any) => (
                   <div key={ex.id} className="bg-slate-50 dark:bg-[#061831] rounded-lg p-3 border border-slate-200 dark:border-slate-700/50">
                     <div className="flex items-center justify-between mb-3">
                       <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{ex.name}</span>
                       <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium">
                         {ex.muscle_group}
                       </span>
                     </div>
                     {ex.exercise_sets && ex.exercise_sets.length > 0 ? (
                       <div className="flex flex-col gap-1.5">
                         {ex.exercise_sets.sort((a: any, b: any) => a.set_number - b.set_number).map((set: any, idx: number) => (
                           <div key={set.id} className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-400 bg-white dark:bg-[#021024]/60 px-3 py-1.5 rounded-md border border-slate-100 dark:border-white/5">
                             <span className="font-medium">Set {set.set_number || idx + 1}</span>
                             <span className="font-mono">{set.weight_kg ? `${set.weight_kg} kg` : '-'} <span className="text-slate-400 mx-1">×</span> {set.reps ? `${set.reps} reps` : '-'}</span>
                           </div>
                         ))}
                       </div>
                     ) : (
                       <p className="text-xs text-slate-500 italic px-1">Tidak ada catatan set.</p>
                     )}
                   </div>
                 ))}
               </div>
            ) : (
               <div className="bg-slate-50 dark:bg-[#061831]/50 rounded-xl p-6 text-center border border-slate-200 dark:border-slate-800 mb-6 flex flex-col items-center">
                 <div className="w-12 h-12 rounded-full bg-white dark:bg-[#021024] flex items-center justify-center text-xl mb-3 shadow-sm border border-slate-100 dark:border-slate-800">
                   📭
                 </div>
                 <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Belum ada catatan latihan</p>
                 <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">Latihan yang dicatat akan muncul di sini</p>
               </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Modal ── */}
      {showModal && (
        <div className={styles.overlay} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            {/* Step indicator */}
            <div className={styles.modalSteps}>
              {[1, 2, 3].map(s => (
                <div key={s} className={`${styles.stepDot} ${step >= s ? styles.stepActive : ""}`}>
                  <span>{s}</span>
                </div>
              ))}
            </div>

            {/* ── Step 1: Pilih Grup Otot ── */}
            {step === 1 && (
              <div className={styles.modalBody}>
                <h3 className={styles.modalTitle}>Pilih Grup Otot</h3>
                <p className={styles.modalSub}>Mau latihan bagian tubuh apa hari ini?</p>
                <div className={styles.muscleGrid}>
                  {MUSCLE_GROUPS.map(mg => (
                    <button
                      key={mg.key}
                      className={`${styles.muscleCard} ${selectedGroup === mg.key ? styles.muscleSelected : ""}`}
                      onClick={() => setSelectedGroup(mg.key)}
                    >
                      <span className={styles.muscleEmoji}>{mg.icon}</span>
                      <span className={styles.muscleLabel}>{mg.label}</span>
                      <span className={styles.muscleDesc}>{mg.desc}</span>
                    </button>
                  ))}
                </div>
                <div className={styles.modalFooter}>
                  <button className={styles.cancelBtn} onClick={() => setShowModal(false)}>Batal</button>
                  <button
                    className={styles.nextBtn}
                    disabled={!selectedGroup}
                    onClick={() => setStep(2)}
                  >
                    Lanjut →
                  </button>
                </div>
              </div>
            )}

            {/* ── Step 2: Pilih Gerakan ── */}
            {step === 2 && selectedGroup && (
              <div className={styles.modalBody}>
                <h3 className={styles.modalTitle}>Pilih Gerakan — {selectedGroup}</h3>
                <p className={styles.modalSub}>Pilih satu atau lebih gerakan latihan</p>
                <div className={styles.exerciseList}>
                  {EXERCISES[selectedGroup].map(ex => (
                    <button
                      key={ex.name}
                      className={`${styles.exerciseItem} ${selectedExercises.includes(ex.name) ? styles.exerciseSelected : ""}`}
                      onClick={() => toggleExercise(ex.name)}
                    >
                      <span className={styles.exerciseCheck}>
                        {selectedExercises.includes(ex.name) ? "✓" : ""}
                      </span>
                      <span className={styles.exerciseIcon}>{ex.icon}</span>
                      <span className={styles.exerciseName}>{ex.name}</span>
                    </button>
                  ))}
                </div>
                <div className={styles.modalFooter}>
                  <button className={styles.cancelBtn} onClick={() => setStep(1)}>← Kembali</button>
                  <button
                    className={styles.nextBtn}
                    disabled={selectedExercises.length === 0}
                    onClick={() => { setCurrentExerciseIdx(0); setStep(3); }}
                  >
                    Lanjut ({selectedExercises.length}) →
                  </button>
                </div>
              </div>
            )}

            {/* ── Step 3: Input Sets ── */}
            {step === 3 && (
              <div className={styles.modalBody}>
                <h3 className={styles.modalTitle}>Input Set & Berat</h3>
                <p className={styles.modalSub}>Atur detail setiap gerakan (opsional)</p>

                <div className={styles.setEditorList}>
                  {selectedExercises.map(name => {
                    const sets = setsMap[name] ?? [];
                    return (
                      <div key={name} className={styles.setEditor}>
                        <div className={styles.setEditorHeader}>
                          <span className={styles.setEditorName}>{name}</span>
                          <button className={styles.addSetBtn} onClick={() => addSet(name)}>+ Set</button>
                        </div>
                        {sets.length === 0 && (
                          <p className={styles.noSetsHint}>Klik "+ Set" untuk menambahkan set</p>
                        )}
                        {sets.map((s, idx) => (
                          <div key={idx} className={styles.setRow}>
                            <span className={styles.setNum}>Set {idx + 1}</span>
                            <input
                              className={styles.setInput}
                              type="number"
                              placeholder="Berat (kg)"
                              value={s.weight}
                              onChange={e => updateSet(name, idx, "weight", e.target.value)}
                            />
                            <span className={styles.setX}>×</span>
                            <input
                              className={styles.setInput}
                              type="number"
                              placeholder="Reps"
                              value={s.reps}
                              onChange={e => updateSet(name, idx, "reps", e.target.value)}
                            />
                            <button className={styles.removeSetBtn} onClick={() => removeSet(name, idx)}>✕</button>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>

                {errorMsg && <p className={styles.errorMsg}>{errorMsg}</p>}

                <div className={styles.modalFooter}>
                  <button className={styles.cancelBtn} onClick={() => setStep(2)}>← Kembali</button>
                  <button
                    className={styles.nextBtn}
                    disabled={saving}
                    onClick={handleSave}
                  >
                    {saving ? "Menyimpan..." : "Simpan Latihan ✓"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
