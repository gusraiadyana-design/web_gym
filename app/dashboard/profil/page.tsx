import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { getProfileStats } from "@/app/actions/workout";
import { Playfair_Display } from "next/font/google";
import { EditNameForm } from "./edit-name-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { HistoryListClient } from "./HistoryListClient";
import styles from "./profil.module.css";

const playfair = Playfair_Display({ subsets: ["latin"] });

const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export default async function ProfilPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return redirect("/login");

  const stats = await getProfileStats();

  const displayName =
    user.user_metadata?.display_name ||
    user.email?.split("@")[0] ||
    "Pengguna";

  const initial = displayName.charAt(0).toUpperCase();

  const joinDate = new Date(user.created_at);
  const joinStr = `Bergabung ${MONTH_NAMES[joinDate.getMonth()]} ${joinDate.getFullYear()}`;

  const sessions: any[] = stats?.sessions ?? [];

  return (
    <main className={styles.main}>
      {/* Header */}
      <header className={styles.header}>
        <div>
          <h2 className={`${styles.pageTitle} ${playfair.className}`}>Profil Kamu</h2>
          <p className={styles.pageSubtitle}>Statistik dan histori latihan lengkap</p>
        </div>
        <ThemeToggle showText={false} />
      </header>
      <div className={styles.divider} />

      <div className={styles.body}>
        {/* ── Left Card ── */}
        <div className={styles.profileCard}>
          {/* Avatar */}
          <div className={styles.avatar}>{initial}</div>
          <h3 className={styles.displayName}>{displayName}</h3>
          <p className={styles.joinDate}>{joinStr}</p>

          {/* Edit name */}
          <EditNameForm currentName={displayName} />

          <div className={styles.cardDivider} />

          {/* Stats */}
          <div className={styles.statsList}>
            <div className={styles.statRow}>
              <span className={styles.statRowLabel}>Bulan Gym</span>
              <span className={styles.statRowValue}>{stats?.bulanGym ?? 0}</span>
            </div>
            <div className={styles.statRow}>
              <span className={styles.statRowLabel}>Total Sesi</span>
              <span className={styles.statRowValue}>{stats?.totalSesi ?? 0}</span>
            </div>
            <div className={styles.statRow}>
              <span className={styles.statRowLabel}>Total Latihan</span>
              <span className={styles.statRowValue}>{stats?.totalLatihan ?? 0}</span>
            </div>
            <div className={styles.statRow}>
              <span className={styles.statRowLabel}>Total Volume</span>
              <span className={styles.statRowValue}>
                {stats?.totalVolume
                  ? stats.totalVolume.toLocaleString("id")
                  : "0"}
              </span>
            </div>
          </div>
        </div>

        {/* ── Right: Histori ── */}
        <div className={styles.historyPanel}>
          <h3 className={styles.historyTitle}>Histori Latihan</h3>
          <HistoryListClient sessions={sessions} />
        </div>
      </div>
    </main>
  );
}

