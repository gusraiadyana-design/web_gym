-- ─── Workout Sessions ───────────────────────────────────────────────
create table if not exists workout_sessions (
    id uuid primary key default gen_random_uuid (),
    user_id uuid references auth.users (id) on delete cascade not null,
    date date not null,
    created_at timestamptz default now()
);

-- ─── Workout Exercises ──────────────────────────────────────────────
create table if not exists workout_exercises (
    id uuid primary key default gen_random_uuid (),
    session_id uuid references workout_sessions (id) on delete cascade not null,
    name text not null,
    muscle_group text not null,
    created_at timestamptz default now()
);

-- ─── Exercise Sets ───────────────────────────────────────────────────
create table if not exists exercise_sets (
    id uuid primary key default gen_random_uuid (),
    exercise_id uuid references workout_exercises (id) on delete cascade not null,
    set_number int not null,
    weight_kg numeric,
    reps int,
    created_at timestamptz default now()
);

-- ─── RLS ─────────────────────────────────────────────────────────────
alter table workout_sessions enable row level security;

alter table workout_exercises enable row level security;

alter table exercise_sets enable row level security;

-- Policies: user hanya bisa lihat & ubah data sendiri
create policy "Users can manage own sessions" on workout_sessions for all using (auth.uid () = user_id)
with
    check (auth.uid () = user_id);

create policy "Users can manage own exercises" on workout_exercises for all using (
    session_id in (
        select id
        from workout_sessions
        where
            user_id = auth.uid ()
    )
);

create policy "Users can manage own sets" on exercise_sets for all using (
    exercise_id in (
        select we.id
        from
            workout_exercises we
            join workout_sessions ws on ws.id = we.session_id
        where
            ws.user_id = auth.uid ()
    )
);

-- ─── Program Latihan ──────────────────────────────────────────────────

-- Program yang dipilih user
create table if not exists user_programs (
    id uuid primary key default gen_random_uuid (),
    user_id uuid references auth.users (id) on delete cascade,
    program_id text, -- '1x','2x',...,'6x','custom'
    activated_at timestamptz default now(),
    is_active boolean default true
);

-- Jadwal custom per user per hari
create table if not exists custom_schedule (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  day_key text, -- 'Mon','Tue',...,'Sun'
  exercises text[], -- ['Squat','Bench Press',...]
  is_rest boolean default false
);

-- Log latihan harian
create table if not exists workout_logs (
    id uuid primary key default gen_random_uuid (),
    user_id uuid references auth.users (id) on delete cascade,
    logged_date date not null,
    exercise_name text not null,
    sets jsonb, -- [{weight: '80', reps: '8'}, ...]
    is_program_placeholder boolean default false,
    created_at timestamptz default now()
);

-- Row Level Security: user hanya bisa akses data sendiri
alter table user_programs enable row level security;

alter table custom_schedule enable row level security;

alter table workout_logs enable row level security;

-- Policies
create policy "own data only" on user_programs for all using (auth.uid () = user_id);

create policy "own data only" on custom_schedule for all using (auth.uid () = user_id);

create policy "own data only" on workout_logs for all using (auth.uid () = user_id);