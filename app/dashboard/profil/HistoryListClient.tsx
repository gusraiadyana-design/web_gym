"use client";

import * as React from "react";
import { deleteWorkoutSession } from "@/lib/actions/workout.actions";
import styles from "./profil.module.css";

const DAY_FULL = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return `${DAY_FULL[d.getDay()]}, ${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

function calcSessionVolume(exercises: any[]): number {
  let v = 0;
  for (const ex of exercises) {
    for (const s of ex.exercise_sets ?? []) {
      if (s.weight_kg && s.reps) v += s.weight_kg * s.reps;
    }
  }
  return v;
}

function calcExerciseVolume(sets: any[]): number {
  return sets.reduce((sum, s) => {
    if (s.weight_kg && s.reps) return sum + s.weight_kg * s.reps;
    return sum;
  }, 0);
}

interface HistoryListClientProps {
  sessions: any[];
}

export function HistoryListClient({ sessions }: HistoryListClientProps) {
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const handleDelete = async (e: React.MouseEvent, dateStr: string) => {
    e.stopPropagation(); // Prevent accordion toggle
    if (!confirm("Apakah Anda yakin ingin menghapus sesi latihan ini?")) return;

    setDeletingId(dateStr);
    try {
      await deleteWorkoutSession(dateStr);
    } catch (err: any) {
      console.error(err);
      alert("Gagal menghapus: " + err.message);
    } finally {
      setDeletingId(null);
    }
  };

  if (sessions.length === 0) {
    return (
      <div className={styles.emptyHistory}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="40" height="40">
          <path d="M4 10v4" /><path d="M8 8v8" /><path d="M16 8v8" /><path d="M20 10v4" /><path d="M8 12h8" />
        </svg>
        <p>Belum ada riwayat latihan.</p>
        <span>Mulai tambahkan latihan di menu Kalender.</span>
      </div>
    );
  }

  return (
    <div className={styles.sessionList}>
      {sessions.map((session) => {
        const exercises: any[] = session.workout_exercises ?? [];
        const sessionVolume = calcSessionVolume(exercises);
        const isExpanded = expandedId === session.id;

        return (
          <div key={session.id} className={`${styles.sessionCard} cursor-pointer transition-all hover:bg-slate-50 dark:hover:bg-[#052659]/10`} onClick={() => toggleExpand(session.id)}>
            {/* Session header */}
            <div className={`${styles.sessionHeader} flex justify-between items-center w-full`}>
              <div className="flex items-center gap-2">
                <span className={styles.sessionDate}>
                  {formatDate(session.date).toUpperCase()}
                </span>
                {sessionVolume > 0 && (
                  <span className={styles.sessionVolume}>
                    {sessionVolume.toLocaleString("id")} kg
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={(e) => handleDelete(e, session.date)}
                  disabled={deletingId === session.date}
                  className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/30 px-2 py-1 rounded text-xs font-semibold transition-colors"
                  title="Hapus Sesi"
                >
                  {deletingId === session.date ? "Menghapus..." : "Hapus"}
                </button>
                <span className={`text-slate-400 dark:text-slate-500 font-bold transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </div>
            </div>

            {/* Exercise rows (Details) */}
            {isExpanded && (
              <div className={`${styles.exerciseRows} mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/40`}>
                {exercises.map((ex: any, idx: number) => {
                  const sets: any[] = ex.exercise_sets ?? [];
                  const exVol = calcExerciseVolume(sets);
                  return (
                    <div key={idx} className={styles.exerciseRow}>
                      <div className={styles.exerciseLeft}>
                        <div className={styles.exerciseIconBox}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                            <path d="M4 10v4" /><path d="M8 8v8" /><path d="M16 8v8" /><path d="M20 10v4" /><path d="M8 12h8" />
                          </svg>
                        </div>
                        <div className={styles.exerciseInfo}>
                          <span className={styles.exerciseName}>{ex.name}</span>
                          <div className={styles.setSummary}>
                            {sets.length === 0 ? (
                              <span className={styles.noSets}>—</span>
                            ) : (
                              sets.map((s: any, i: number) => (
                                <span key={i} className={styles.setChip}>
                                  Set {s.set_number}: {s.weight_kg ?? "—"}kg × {s.reps ?? "—"}
                                </span>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                      {exVol > 0 && (
                        <span className={styles.exerciseVolume}>
                          {exVol.toLocaleString("id")} kg
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
