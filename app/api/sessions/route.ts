import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const year = parseInt(searchParams.get("year") ?? "0");
  const month = parseInt(searchParams.get("month") ?? "0"); // 1-indexed

  if (!year || !month) {
    return NextResponse.json([], { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json([], { status: 401 });

  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const endDate = new Date(year, month, 0).toISOString().split("T")[0];

  const { data: sessionData } = await supabase
    .from("workout_sessions")
    .select("date")
    .eq("user_id", user.id)
    .gte("date", startDate)
    .lte("date", endDate);

  const { data: logData } = await supabase
    .from("workout_logs")
    .select("logged_date")
    .eq("user_id", user.id)
    .gte("logged_date", startDate)
    .lte("logged_date", endDate);

  const datesSet = new Set<string>();
  sessionData?.forEach(s => {
    if (s.date) datesSet.add(s.date);
  });
  logData?.forEach(l => {
    if (l.logged_date) datesSet.add(l.logged_date);
  });

  return NextResponse.json(Array.from(datesSet));
}
