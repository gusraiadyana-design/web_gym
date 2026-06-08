export type DayKey = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export interface ProgramDay {
  dayKey: DayKey;
  focus: string;
  exercises: string[];
  isRest: boolean;
}

export interface Program {
  id: string;
  name: string;
  frequency: string;
  desc: string;
  schedule: ProgramDay[];
}

export const DAYS_ORDER: DayKey[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const DAYS_FULL_NAMES: Record<DayKey, string> = {
  Mon: "Senin",
  Tue: "Selasa",
  Wed: "Rabu",
  Thu: "Kamis",
  Fri: "Jumat",
  Sat: "Sabtu",
  Sun: "Minggu"
};

export const DAYS_SHORT_NAMES: Record<DayKey, string> = {
  Mon: "Sen",
  Tue: "Sel",
  Wed: "Rab",
  Thu: "Kam",
  Fri: "Jum",
  Sat: "Sab",
  Sun: "Min"
};

export const PROGRAMS: Program[] = [
  {
    id: "1x",
    name: "Full Body Starter",
    frequency: "1x / minggu",
    desc: "Sangat cocok untuk pemula atau individu dengan kesibukan tinggi untuk menjaga kebugaran dasar.",
    schedule: [
      { dayKey: "Mon", focus: "Full Body Latihan", exercises: ["Squat", "Bench Press", "Pull Up", "Plank"], isRest: false },
      { dayKey: "Tue", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Wed", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Thu", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Fri", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Sat", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Sun", focus: "Istirahat", exercises: [], isRest: true }
    ]
  },
  {
    id: "2x",
    name: "Upper / Lower Split",
    frequency: "2x / minggu",
    desc: "Pembagian seimbang antara tubuh bagian atas dan bawah, ideal untuk pemulihan optimal.",
    schedule: [
      { dayKey: "Mon", focus: "Tubuh Bagian Atas (Upper A)", exercises: ["Bench Press", "Pull Up", "Incline Bench Press", "Barbell Row"], isRest: false },
      { dayKey: "Tue", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Wed", focus: "Tubuh Bagian Bawah (Lower A)", exercises: ["Squat", "Romanian Deadlift", "Lunges", "Calf Raises"], isRest: false },
      { dayKey: "Thu", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Fri", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Sat", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Sun", focus: "Istirahat", exercises: [], isRest: true }
    ]
  },
  {
    id: "3x",
    name: "Push / Pull / Legs Classic",
    frequency: "3x / minggu",
    desc: "Metode klasik terpopuler yang membagi gerakan otot berdasarkan fungsinya (Dorong, Tarik, Kaki).",
    schedule: [
      { dayKey: "Mon", focus: "Dorong (Push Day)", exercises: ["Bench Press", "Chest Press Machine", "Push Up", "Dips"], isRest: false },
      { dayKey: "Tue", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Wed", focus: "Tarik (Pull Day)", exercises: ["Deadlift", "Lat Pulldown", "Cable Row", "Face Pull"], isRest: false },
      { dayKey: "Thu", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Fri", focus: "Kaki & Core (Legs & Core)", exercises: ["Squat", "Leg Press", "Calf Raises", "Plank"], isRest: false },
      { dayKey: "Sat", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Sun", focus: "Istirahat", exercises: [], isRest: true }
    ]
  },
  {
    id: "4x",
    name: "Hypertrophy Upper / Lower",
    frequency: "4x / minggu",
    desc: "Program frekuensi sedang untuk membangun kekuatan dan massa otot secara signifikan.",
    schedule: [
      { dayKey: "Mon", focus: "Tubuh Bagian Atas (Upper A)", exercises: ["Bench Press", "Barbell Row", "Incline Bench Press", "Pull Up"], isRest: false },
      { dayKey: "Tue", focus: "Tubuh Bagian Bawah (Lower A)", exercises: ["Squat", "Romanian Deadlift", "Leg Extension", "Calf Raises"], isRest: false },
      { dayKey: "Wed", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Thu", focus: "Tubuh Bagian Atas (Upper B)", exercises: ["Dips", "Lat Pulldown", "Chest Press Machine", "Cable Row"], isRest: false },
      { dayKey: "Fri", focus: "Tubuh Bagian Bawah (Lower B)", exercises: ["Leg Press", "Lunges", "Leg Curl", "Hanging Knee Raise"], isRest: false },
      { dayKey: "Sat", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Sun", focus: "Istirahat", exercises: [], isRest: true }
    ]
  },
  {
    id: "5x",
    name: "Athlete Split (Otot Spesifik)",
    frequency: "5x / minggu",
    desc: "Fokus tinggi pada kelompok otot tertentu per hari, cocok untuk level menengah ke atas.",
    schedule: [
      { dayKey: "Mon", focus: "Dada & Core", exercises: ["Bench Press", "Incline Bench Press", "Push Up", "Russian Twist"], isRest: false },
      { dayKey: "Tue", focus: "Punggung", exercises: ["Deadlift", "Pull Up", "Lat Pulldown", "Face Pull"], isRest: false },
      { dayKey: "Wed", focus: "Kaki", exercises: ["Squat", "Leg Press", "Romanian Deadlift", "Calf Raises"], isRest: false },
      { dayKey: "Thu", focus: "Istirahat", exercises: [], isRest: true },
      { dayKey: "Fri", focus: "Bahu & Lengan", exercises: ["Cable Crossover", "Dips", "Chest Press Machine", "Lat Pulldown"], isRest: false },
      { dayKey: "Sat", focus: "Core & Fitness Ringan", exercises: ["Plank", "Crunches", "Russian Twist", "Hanging Knee Raise"], isRest: false },
      { dayKey: "Sun", focus: "Istirahat", exercises: [], isRest: true }
    ]
  },
  {
    id: "6x",
    name: "Push / Pull / Legs Intense",
    frequency: "6x / minggu",
    desc: "Intensitas tinggi dengan volume besar untuk pemulihan aktif dan perkembangan maksimal.",
    schedule: [
      { dayKey: "Mon", focus: "Dorong (Push A)", exercises: ["Bench Press", "Incline Bench Press", "Dips", "Push Up"], isRest: false },
      { dayKey: "Tue", focus: "Tarik (Pull A)", exercises: ["Deadlift", "Pull Up", "Barbell Row", "Lat Pulldown"], isRest: false },
      { dayKey: "Wed", focus: "Kaki (Legs A)", exercises: ["Squat", "Leg Press", "Leg Curl", "Calf Raises"], isRest: false },
      { dayKey: "Thu", focus: "Dorong (Push B)", exercises: ["Chest Press Machine", "Cable Crossover", "Dips", "Push Up"], isRest: false },
      { dayKey: "Fri", focus: "Tarik (Pull B)", exercises: ["Lat Pulldown", "Cable Row", "Face Pull", "Single-Arm Dumbbell Row"], isRest: false },
      { dayKey: "Sat", focus: "Kaki & Core (Legs & Core B)", exercises: ["Hack Squat", "Romanian Deadlift", "Lunges", "Plank"], isRest: false },
      { dayKey: "Sun", focus: "Istirahat", exercises: [], isRest: true }
    ]
  }
];

export function getDayOfWeekKey(date: Date): DayKey {
  // Returns 'Mon', 'Tue', etc. based on index. Date.getDay() returns 0 for Sunday, 1 for Monday, etc.
  const days: DayKey[] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days[date.getDay()];
}

export function formatDateToYYYYMMDD(date: Date): string {
  const offset = date.getTimezoneOffset();
  const adjusted = new Date(date.getTime() - (offset * 60 * 1000));
  return adjusted.toISOString().split("T")[0];
}
