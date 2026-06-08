import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { PROGRAMS, DAYS_FULL_NAMES } from "@/lib/programs";
import { activateProgram } from "@/lib/actions/program.actions";

interface ProgramDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProgramDetailPage({ params }: ProgramDetailPageProps) {
  const { id } = await params;
  const program = PROGRAMS.find((p) => p.id === id);

  if (!program) {
    return notFound();
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login");
  }

  // Check if this program is currently active for the user
  const { data: activePrograms } = await supabase
    .from("user_programs")
    .select("*")
    .eq("user_id", user.id)
    .eq("program_id", id)
    .eq("is_active", true)
    .maybeSingle();

  const isCurrentActive = !!activePrograms;

  const trainingDaysCount = program.schedule.filter((d) => !d.isRest).length;
  const restDaysCount = program.schedule.filter((d) => d.isRest).length;

  async function handleActivate() {
    "use server";
    await activateProgram(id);
    redirect("/dashboard/program-latihan");
  }

  return (
    <main className="flex-1 p-6 md:p-10 max-w-4xl mx-auto w-full">
      {/* Back Button */}
      <Link
        href="/dashboard/program-latihan"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-[#C1E8FF] mb-6 transition-colors"
      >
        <span>←</span> Kembali ke Program Latihan
      </Link>

      <header className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-800/40">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-[#5483B3]/10 dark:bg-[#7DA0CA]/10 text-[#5483B3] dark:text-[#7DA0CA]">
              {program.frequency}
            </span>
            {isCurrentActive && (
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                Sedang Aktif
              </span>
            )}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-2 font-heading">
            {program.name}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
            {program.desc}
          </p>
        </div>

        <form action={handleActivate} className="flex-shrink-0">
          <button
            type="submit"
            disabled={isCurrentActive}
            className={`w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-semibold tracking-wide shadow-md transition-all ${
              isCurrentActive
                ? "bg-slate-100 dark:bg-[#052659]/30 text-slate-400 dark:text-slate-500 cursor-not-allowed border border-slate-200 dark:border-[#052659]/20"
                : "bg-gradient-to-r from-[#5483B3] to-[#7DA0CA] hover:from-[#5483B3]/90 hover:to-[#7DA0CA]/90 text-white dark:text-[#021024] hover:scale-[1.02] active:scale-[0.98]"
            }`}
          >
            {isCurrentActive ? "Program Sedang Aktif" : "Aktifkan Program Ini"}
          </button>
        </form>
      </header>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-slate-50 dark:bg-[#052659]/20 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/20 text-center">
          <p className="text-2xl font-bold text-slate-800 dark:text-white font-heading">{trainingDaysCount}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">Hari Latihan / Minggu</p>
        </div>
        <div className="bg-slate-50 dark:bg-[#052659]/20 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/20 text-center">
          <p className="text-2xl font-bold text-slate-800 dark:text-white font-heading">{restDaysCount}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">Hari Istirahat / Minggu</p>
        </div>
      </div>

      {/* Weekly Schedule Detail */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-[#C1E8FF] mb-4 font-heading">
          Rincian Jadwal Latihan
        </h2>
        <div className="flex flex-col gap-4">
          {program.schedule.map((day) => (
            <div
              key={day.dayKey}
              className={`flex flex-col md:flex-row gap-4 p-5 rounded-2xl border transition-all ${
                day.isRest
                  ? "bg-slate-50/50 dark:bg-[#021024]/20 border-slate-100 dark:border-slate-800/30 opacity-70"
                  : "bg-white dark:bg-[#052659]/10 border-slate-100 dark:border-slate-800/40"
              }`}
            >
              {/* Day Badge */}
              <div className="md:w-32 flex-shrink-0 flex items-center md:items-start md:flex-col gap-2">
                <span className="text-sm font-bold text-slate-800 dark:text-white font-heading">
                  {DAYS_FULL_NAMES[day.dayKey]}
                </span>
                <span className={`px-2 py-0.5 text-[10px] font-semibold rounded ${
                  day.isRest
                    ? "bg-slate-200/60 dark:bg-slate-800 text-slate-400 dark:text-slate-500"
                    : "bg-[#5483B3]/10 dark:bg-[#7DA0CA]/10 text-[#5483B3] dark:text-[#7DA0CA]"
                }`}>
                  {day.isRest ? "Istirahat" : "Latihan"}
                </span>
              </div>

              {/* Day Focus & Exercises */}
              <div className="flex-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-200 mb-2.5">
                  {day.focus}
                </h4>
                {day.exercises.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {day.exercises.map((exName, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-[#021024]/60 text-slate-600 dark:text-[#C1E8FF] border border-slate-100 dark:border-slate-800/30"
                      >
                        🏋️ {exName}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                    Hari pemulihan. Waktunya otot beristirahat dan bertumbuh! 💤
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
