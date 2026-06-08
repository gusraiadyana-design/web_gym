import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { PROGRAMS, DAYS_FULL_NAMES, DAYS_SHORT_NAMES, DAYS_ORDER } from "@/lib/programs";
import { deactivateProgram } from "@/lib/actions/program.actions";

export const metadata = {
  title: "Program Latihan - SA Fitness",
  description: "Pilih dan kelola program latihan kebugaran Anda",
};

export default async function ProgramLatihanPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login");
  }

  // Fetch active program
  const { data: activePrograms, error } = await supabase
    .from("user_programs")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .order("activated_at", { ascending: false });

  const activeProgram = activePrograms && activePrograms.length > 0 ? activePrograms[0] : null;
  const activeProgramId = activeProgram ? activeProgram.program_id : null;

  // Find active program details
  const activeProgramDetails = PROGRAMS.find(p => p.id === activeProgramId);

  return (
    <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">
      <header className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-[#C1E8FF] mb-2 font-heading">
            Program Latihan
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Pilih program latihan terstruktur untuk membantu Anda mencapai target fitness Anda.
          </p>
        </div>
      </header>

      {/* Active Program Banner */}
      {activeProgramId && (
        <div className="mb-8 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl">
              ⚡
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Program Aktif Saat Ini
              </p>
              <h2 className="text-lg font-bold text-slate-800 dark:text-emerald-200 font-heading">
                {activeProgramId === "custom" ? "Program Kustom Mandiri" : activeProgramDetails?.name}
              </h2>
            </div>
          </div>
          <form action={deactivateProgram}>
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold tracking-wide shadow-md transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Nonaktifkan Program
            </button>
          </form>
        </div>
      )}

      {/* Grid Program */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 6 Preset Programs */}
        {PROGRAMS.map((program) => {
          const isActive = activeProgramId === program.id;
          const trainingDaysCount = program.schedule.filter(d => !d.isRest).length;

          return (
            <div
              key={program.id}
              className={`relative flex flex-col rounded-2xl bg-white dark:bg-[#052659]/30 border-2 overflow-hidden transition-all duration-300 group hover:shadow-xl hover:-translate-y-1 ${
                isActive
                  ? "border-[#5483B3] dark:border-[#7DA0CA] shadow-lg dark:shadow-[#052659]/20"
                  : "border-slate-100 dark:border-[#052659]/40"
              }`}
            >
              {/* Top Banner Accent */}
              <div className="h-1.5 w-full bg-gradient-to-r from-[#5483B3] to-[#7DA0CA]" />

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <span className="px-3 py-1 text-xs font-semibold rounded-full bg-slate-100 dark:bg-[#052659]/80 text-slate-600 dark:text-[#C1E8FF]">
                    {program.frequency}
                  </span>
                  {isActive && (
                    <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      Aktif
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-heading group-hover:text-[#5483B3] dark:group-hover:text-[#7DA0CA] transition-colors">
                  {program.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 flex-1 line-clamp-2">
                  {program.desc}
                </p>

                {/* 7-Day Preview */}
                <div className="mb-6">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5">
                    Jadwal Mingguan
                  </p>
                  <div className="grid grid-cols-7 gap-1 bg-slate-50 dark:bg-[#021024]/40 p-2 rounded-xl border border-slate-100/50 dark:border-slate-800/30">
                    {program.schedule.map((day) => (
                      <div
                        key={day.dayKey}
                        className="flex flex-col items-center gap-1"
                        title={`${DAYS_FULL_NAMES[day.dayKey]}: ${day.focus}`}
                      >
                        <span className="text-[9px] font-semibold text-slate-400 dark:text-slate-500">
                          {DAYS_SHORT_NAMES[day.dayKey].substring(0, 1)}
                        </span>
                        <div
                          className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] ${
                            day.isRest
                              ? "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600"
                              : "bg-[#5483B3]/20 dark:bg-[#7DA0CA]/20 text-[#5483B3] dark:text-[#7DA0CA]"
                          }`}
                        >
                          {day.isRest ? "💤" : "🔥"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Link */}
                <Link
                  href={`/dashboard/program-latihan/${program.id}`}
                  className={`mt-auto w-full block text-center py-2.5 px-4 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                    isActive
                      ? "bg-[#5483B3] hover:bg-[#5483B3]/90 text-white dark:bg-[#7DA0CA] dark:hover:bg-[#7DA0CA]/90 dark:text-[#021024]"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-700 dark:bg-[#021024]/60 dark:hover:bg-[#021024] dark:text-[#C1E8FF]"
                  }`}
                >
                  {isActive ? "Lihat Jadwal Aktif" : "Lihat Detail Program"}
                </Link>
              </div>
            </div>
          );
        })}

        {/* 1 Custom Card */}
        {(() => {
          const isCustomActive = activeProgramId === "custom";

          return (
            <div
              className={`relative flex flex-col rounded-2xl bg-gradient-to-b from-white to-slate-50/50 dark:from-[#052659]/20 dark:to-[#052659]/10 border-2 border-dashed overflow-hidden transition-all duration-300 group hover:shadow-xl hover:-translate-y-1 ${
                isCustomActive
                  ? "border-[#5483B3] dark:border-[#7DA0CA] shadow-lg dark:shadow-[#052659]/20 border-solid"
                  : "border-slate-300 dark:border-[#052659]/60"
              }`}
            >
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-[#5483B3]/10 dark:bg-[#7DA0CA]/10 text-[#5483B3] dark:text-[#7DA0CA] border border-[#5483B3]/20 dark:border-[#7DA0CA]/20">
                      Fleksibel
                    </span>
                    {isCustomActive && (
                      <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        Aktif
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-heading group-hover:text-[#5483B3] dark:group-hover:text-[#7DA0CA] transition-colors">
                    Pembuat Program Kustom Mandiri
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                    Buat program latihan sendiri! Atur hari latihan, hari istirahat, dan pilih latihan favorit Anda sesuka hati.
                  </p>
                </div>

                <Link
                  href="/dashboard/program-latihan/custom"
                  className={`w-full block text-center py-2.5 px-4 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                    isCustomActive
                      ? "bg-[#5483B3] hover:bg-[#5483B3]/90 text-white dark:bg-[#7DA0CA] dark:hover:bg-[#7DA0CA]/90 dark:text-[#021024]"
                      : "bg-[#052659]/10 hover:bg-[#052659]/20 text-[#5483B3] dark:bg-[#052659]/30 dark:hover:bg-[#052659]/40 dark:text-[#C1E8FF]"
                  }`}
                >
                  {isCustomActive ? "Edit Program Custom" : "Rancang Program Sendiri"}
                </Link>
              </div>
            </div>
          );
        })()}
      </div>
    </main>
  );
}
