import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { Sidebar } from "@/components/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login");
  }

  return (
    <div className="flex h-screen bg-[var(--main-bg)] flex-col md:flex-row w-full overflow-hidden">
      <Sidebar />
      <div className="flex-1 min-w-0 overflow-auto pt-[60px] md:pt-0">
        {children}
      </div>
    </div>
  );
}
