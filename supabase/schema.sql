-- Run this script in Supabase SQL Editor.
-- It creates tables for auth profiles, quizzes, questions, choices, attempts, and answers.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique not null,
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  description text not null default '',
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  prompt text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.choices (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions (id) on delete cascade,
  choice_text text not null,
  is_correct boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes (id) on delete cascade,
  participant_id uuid not null references public.profiles (id) on delete cascade,
  score int not null default 0,
  total_questions int not null default 0,
  percentage int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  selected_choice_id uuid references public.choices (id) on delete set null,
  is_correct boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_quizzes_owner on public.quizzes (owner_id);
create index if not exists idx_questions_quiz on public.questions (quiz_id);
create index if not exists idx_choices_question on public.choices (question_id);
create index if not exists idx_attempts_quiz on public.attempts (quiz_id);
create index if not exists idx_attempts_participant on public.attempts (participant_id);
create index if not exists idx_attempt_answers_attempt on public.attempt_answers (attempt_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.profiles.full_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists quizzes_touch_updated_at on public.quizzes;
create trigger quizzes_touch_updated_at
  before update on public.quizzes
  for each row execute procedure public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.quizzes enable row level security;
alter table public.questions enable row level security;
alter table public.choices enable row level security;
alter table public.attempts enable row level security;
alter table public.attempt_answers enable row level security;

-- Profiles
create policy "Users can read all profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Quizzes
create policy "Users can create own quizzes"
  on public.quizzes for insert
  to authenticated
  with check (auth.uid() = owner_id);

create policy "Users can read public quizzes or own quizzes"
  on public.quizzes for select
  to authenticated
  using (is_public = true or owner_id = auth.uid());

create policy "Owners can update own quizzes"
  on public.quizzes for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "Owners can delete own quizzes"
  on public.quizzes for delete
  to authenticated
  using (owner_id = auth.uid());

-- Questions and choices are readable when parent quiz is visible.
create policy "Users can insert questions for own quizzes"
  on public.questions for insert
  to authenticated
  with check (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and q.owner_id = auth.uid()
    )
  );

create policy "Users can read questions from visible quizzes"
  on public.questions for select
  to authenticated
  using (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and (q.is_public = true or q.owner_id = auth.uid())
    )
  );

create policy "Users can insert choices for own quiz questions"
  on public.choices for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.questions qs
      join public.quizzes q on q.id = qs.quiz_id
      where qs.id = question_id and q.owner_id = auth.uid()
    )
  );

create policy "Users can read choices from visible quizzes"
  on public.choices for select
  to authenticated
  using (
    exists (
      select 1
      from public.questions qs
      join public.quizzes q on q.id = qs.quiz_id
      where qs.id = question_id and (q.is_public = true or q.owner_id = auth.uid())
    )
  );

-- Attempts
create policy "Users can insert own attempts"
  on public.attempts for insert
  to authenticated
  with check (participant_id = auth.uid());

create policy "Participant or quiz owner can read attempts"
  on public.attempts for select
  to authenticated
  using (
    participant_id = auth.uid()
    or exists (
      select 1 from public.quizzes q where q.id = quiz_id and q.owner_id = auth.uid()
    )
  );

create policy "Users can insert attempt answers for own attempts"
  on public.attempt_answers for insert
  to authenticated
  with check (
    exists (
      select 1 from public.attempts a
      where a.id = attempt_id and a.participant_id = auth.uid()
    )
  );

create policy "Participant or quiz owner can read attempt answers"
  on public.attempt_answers for select
  to authenticated
  using (
    exists (
      select 1
      from public.attempts a
      join public.quizzes q on q.id = a.quiz_id
      where a.id = attempt_id
        and (a.participant_id = auth.uid() or q.owner_id = auth.uid())
    )
  );
