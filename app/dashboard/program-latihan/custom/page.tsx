import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { DAYS_ORDER } from "@/lib/programs";
import { CustomProgramClient } from "./CustomProgramClient";

export const metadata = {
  title: "Rancang Program Latihan - SA Fitness",
  description: "Buat program latihan kustom Anda sendiri",
};

export default async function CustomProgramPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login");
  }

  // Fetch existing custom schedule for user
  const { data: existingSchedule, error } = await supabase
    .from("custom_schedule")
    .select("*")
    .eq("user_id", user.id);

  // Initialize schedule with defaults (Rest Day: true, exercises: [])
  // and overwrite with any existing database configuration
  const initialSchedule = DAYS_ORDER.map((dayKey) => {
    const existing = existingSchedule?.find((s) => s.day_key === dayKey);
    return {
      dayKey,
      exercises: existing?.exercises || [],
      isRest: existing ? existing.is_rest : true,
    };
  });

  return (
    <main className="flex-1 p-6 md:p-10 max-w-5xl mx-auto w-full">
      {/* Back Button */}
      <Link
        href="/dashboard/program-latihan"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-[#C1E8FF] mb-6 transition-colors"
      >
        <span>←</span> Kembali ke Program Latihan
      </Link>

      <header className="mb-8 pb-6 border-b border-slate-100 dark:border-slate-800/40">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2 font-heading">
          Pembuat Program Kustom Mandiri
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Susun latihan dan hari istirahat mingguan sesuai dengan kenyamanan dan target pribadi Anda.
        </p>
      </header>

      {/* Render Client Side Custom Builder */}
      <CustomProgramClient initialSchedule={initialSchedule} />
    </main>
  );
}
