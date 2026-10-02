-- =====================================================================
-- Learnova: initial database schema for Supabase (PostgreSQL)
--
-- Run this once in the Supabase SQL editor (or with `supabase db push`).
-- It creates every table, the security rules (Row Level Security), the
-- triggers that keep streaks / review queue / daily totals up to date,
-- the group message filter, quiz battles and leaderboards.
--
-- Conventions
--   * Every student-owned row carries student_id = the signed-in user.
--   * Students never write answers' correctness, streaks or ranks
--     directly: triggers and functions on the server work them out.
--   * "Lagos day" = the calendar day in Africa/Lagos time.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 0. Small helpers
-- ---------------------------------------------------------------------

create or replace function public.lagos_date(ts timestamptz)
returns date language sql immutable as $$
  select (ts at time zone 'Africa/Lagos')::date
$$;

create or replace function public.lagos_today()
returns date language sql stable as $$
  select (now() at time zone 'Africa/Lagos')::date
$$;

-- Monday of the current week, Lagos time
create or replace function public.lagos_week_start()
returns date language sql stable as $$
  select date_trunc('week', public.lagos_today())::date
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;


-- ---------------------------------------------------------------------
-- 1. Reference data: exams, subjects, universities
-- ---------------------------------------------------------------------

create table public.exams (
  id   text primary key,                 -- 'UTME', 'WASSCE', 'NECO_SSCE', 'POST_UTME'
  name text not null,
  body text not null                     -- 'JAMB', 'WAEC', 'NECO', 'University'
);

create table public.subjects (
  id                text primary key,    -- 'chemistry'
  name              text not null,
  is_launch_subject boolean not null default false
);

-- Schools a student can aim for: universities and polytechnics. The same
-- list is bundled in the app (src/content/schools.ts) so it can be searched
-- offline; seed_generated.sql is made from it.
create table public.universities (
  id               text primary key,     -- 'unilag'
  name             text not null,
  short_name       text not null,        -- the name students use, e.g. UNILAG; '' if there isn't one
  state            text,
  kind             text check (kind in ('federal', 'state', 'private', 'poly')),
  post_utme_format jsonb                 -- e.g. {"questions": 40, "minutes": 60, "sections": ["english", "maths", "general"]}
);


-- ---------------------------------------------------------------------
-- 2. Staff (content team, moderators, admins)
-- ---------------------------------------------------------------------

create table public.staff (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  role     text not null check (role in ('admin', 'editor', 'reviewer', 'writer', 'moderator')),
  added_at timestamptz not null default now()
);

create or replace function public.has_staff_role(roles text[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where user_id = auth.uid() and role = any(roles))
$$;


-- ---------------------------------------------------------------------
-- 3. Syllabus: each exam's syllabus, split into sections and topics.
--    Topics are shared across exams; syllabus_topics places a topic
--    inside a particular exam's syllabus.
-- ---------------------------------------------------------------------

create table public.syllabus_versions (
  id         uuid primary key default gen_random_uuid(),
  exam_id    text not null references public.exams(id),
  subject_id text not null references public.subjects(id),
  exam_year  int  not null,
  source_url text,                       -- link to the official syllabus
  published  boolean not null default false,
  unique (exam_id, subject_id, exam_year)
);

create table public.syllabus_sections (
  id                  uuid primary key default gen_random_uuid(),
  syllabus_version_id uuid not null references public.syllabus_versions(id) on delete cascade,
  position            int  not null,
  name                text not null,
  unique (syllabus_version_id, position)
);

create table public.topics (
  id              uuid primary key default gen_random_uuid(),
  subject_id      text not null references public.subjects(id),
  name            text not null,
  quick_rules_md  text,                  -- the "Quick rules" card on the topic page
  comes_up_often  boolean not null default false,
  -- The lesson on the topic's Learn tab. Every part is optional. A topic is
  -- shared by all the exams that include it, so its lesson is made once.
  notes_md           text,               -- study notes: shown in the app, saved as a PDF on the phone
  notes_pdf_path     text,               -- a ready-made PDF in Storage, if the team has one
  video_url          text,               -- a YouTube link, or a direct link to an MP4 file
  video_title        text,
  video_duration_sec int check (video_duration_sec > 0),
  video_size_bytes   bigint check (video_size_bytes > 0),  -- so the app can show the data cost
  video_chapters     jsonb not null default '[]',          -- [{"atSec": 0, "name": "Introduction"}]
  unique (subject_id, name),
  -- a video needs a title to be listed (its length is optional)
  check (video_url is null or video_title is not null)
);

create table public.syllabus_topics (
  section_id uuid not null references public.syllabus_sections(id) on delete cascade,
  topic_id   uuid not null references public.topics(id) on delete cascade,
  position   int  not null,
  objectives text[] not null default '{}', -- "what the syllabus expects"
  primary key (section_id, topic_id)
);


-- ---------------------------------------------------------------------
-- 4. Questions, options, explanations
-- ---------------------------------------------------------------------

create table public.questions (
  id               uuid primary key default gen_random_uuid(),
  subject_id       text not null references public.subjects(id),
  topic_id         uuid not null references public.topics(id),
  stem_md          text not null,
  difficulty       smallint not null default 2 check (difficulty between 1 and 3),
  expected_seconds int not null default 45 check (expected_seconds > 0),
  source_type      text not null check (source_type in ('original', 'contributed', 'licensed')),
  source_note      text,                 -- contributor's name, or the licence reference
  past_exam_id     text references public.exams(id),  -- only for licensed past questions
  past_exam_year   int,
  status           text not null default 'draft' check (status in ('draft', 'in_review', 'live', 'retired')),
  author_id        uuid references auth.users(id),
  reviewer_id      uuid references auth.users(id),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  -- a year tag only makes sense together with an exam
  check ((past_exam_id is null) = (past_exam_year is null)),
  -- real past-paper questions only when licensed
  check (past_exam_id is null or source_type = 'licensed'),
  -- two-teacher rule: nothing goes live without a reviewer who isn't the author
  check (status <> 'live' or reviewer_id is not null),
  check (reviewer_id is null or author_id is null or reviewer_id <> author_id)
);
create index questions_topic on public.questions (topic_id) where status = 'live';

create trigger questions_touch before update on public.questions
  for each row execute function public.touch_updated_at();

-- which exams a question is written for (a question can suit several)
create table public.question_exams (
  question_id uuid references public.questions(id) on delete cascade,
  exam_id     text references public.exams(id),
  primary key (question_id, exam_id)
);

create table public.question_options (
  id          uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  label       char(1) not null check (label in ('A', 'B', 'C', 'D', 'E')),
  text_md     text not null,
  is_correct  boolean not null default false,
  unique (question_id, label)
);
-- at most one correct option per question
create unique index question_options_one_correct on public.question_options (question_id) where is_correct;

create table public.explanations (
  question_id       uuid primary key references public.questions(id) on delete cascade,
  steps_md          text not null,       -- "Here's the trick"
  common_mistake_md text                 -- "Why not +6? ..."
);

-- Offline subject packs: files built on the server and stored in
-- Supabase Storage; the phone downloads one per subject.
create table public.content_packs (
  id             uuid primary key default gen_random_uuid(),
  subject_id     text not null references public.subjects(id),
  version        int  not null,
  storage_path   text not null,
  question_count int  not null,
  size_bytes     bigint,
  published_at   timestamptz,
  unique (subject_id, version)
);


-- ---------------------------------------------------------------------
-- 5. Students
-- ---------------------------------------------------------------------

create table public.profiles (
  id                   uuid primary key references auth.users(id) on delete cascade,
  first_name           text not null check (char_length(first_name) between 1 and 40),
  last_initial         char(1),
  class_level          text check (class_level in ('SS1', 'SS2', 'SS3', 'Finished school')),
  age_band             text not null check (age_band in ('under_18', '18_plus')),
  target_university_id text references public.universities(id),
  target_school_name   text check (char_length(target_school_name) <= 80),  -- a school the student typed because it wasn't in the list
  target_course        text check (char_length(target_course) <= 80),
  exam_year            int,
  show_on_leaderboards boolean not null default true,
  daily_reminder       time,
  created_at           timestamptz not null default now()
);

-- Students cannot change their own age band (it decides which groups
-- they can see). Only staff, or the server, can.
create or replace function public.profiles_lock_age_band()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.age_band is distinct from old.age_band
     and auth.uid() is not null
     and not public.has_staff_role(array['admin']) then
    raise exception 'Age band can only be changed by an admin';
  end if;
  return new;
end;
$$;
create trigger profiles_lock_age_band before update on public.profiles
  for each row execute function public.profiles_lock_age_band();

-- A parent approves before an under-18 can join groups.
create table public.parent_consents (
  id             uuid primary key default gen_random_uuid(),
  student_id     uuid not null references public.profiles(id) on delete cascade,
  parent_contact text not null,          -- the phone or email the approval link went to
  status         text not null default 'pending' check (status in ('pending', 'approved', 'revoked')),
  requested_at   timestamptz not null default now(),
  decided_at     timestamptz
);

create table public.student_exams (
  student_id       uuid references public.profiles(id) on delete cascade,
  exam_id          text references public.exams(id),
  exam_date        date,
  date_is_expected boolean not null default true,  -- true until the exam body announces it
  primary key (student_id, exam_id)
);

create table public.student_subjects (
  student_id uuid references public.profiles(id) on delete cascade,
  exam_id    text references public.exams(id),
  subject_id text references public.subjects(id),
  primary key (student_id, exam_id, subject_id)
);


-- ---------------------------------------------------------------------
-- 6. Practice, answers, review queue, daily totals, streaks, plan
-- ---------------------------------------------------------------------

-- ids are created on the phone, so sessions and answers work offline and
-- re-sending the same one after a bad connection is harmless.
create table public.practice_sessions (
  id             uuid primary key,
  student_id     uuid not null references public.profiles(id) on delete cascade,
  kind           text not null check (kind in ('topic_set', 'review', 'diagnostic', 'mock', 'past_questions')),
  exam_id        text references public.exams(id),
  subject_id     text references public.subjects(id),
  topic_id       uuid references public.topics(id),
  started_at     timestamptz not null,
  finished_at    timestamptz,
  correct_count  int,
  question_count int
);
create index practice_sessions_student on public.practice_sessions (student_id, started_at desc);

create table public.answers (
  id          uuid primary key,
  session_id  uuid not null references public.practice_sessions(id) on delete cascade,
  student_id  uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  option_id   uuid references public.question_options(id),   -- null = skipped
  is_correct  boolean not null default false,                 -- set by the server, see trigger
  time_ms     int not null check (time_ms >= 0),
  answered_at timestamptz not null
);
create index answers_student_time on public.answers (student_id, answered_at desc);

-- Missed questions come back after 1, 3 and 7 days.
create table public.review_queue (
  student_id  uuid references public.profiles(id) on delete cascade,
  question_id uuid references public.questions(id) on delete cascade,
  due_on      date not null,
  step        smallint not null default 0,   -- 0 = due in 1 day, 1 = in 3 days, 2 = in 7 days
  primary key (student_id, question_id)
);

create table public.daily_activity (
  student_id         uuid references public.profiles(id) on delete cascade,
  day                date not null,
  questions_answered int  not null default 0,
  counted_questions  int  not null default 0,  -- answers that took at least 3 seconds (leaderboard)
  correct_answers    int  not null default 0,
  sessions_finished  int  not null default 0,
  primary key (student_id, day)
);

create table public.streaks (
  student_id      uuid primary key references public.profiles(id) on delete cascade,
  current_days    int  not null default 0,
  best_days       int  not null default 0,
  last_active_day date,
  rest_day_week   date                    -- Monday of the week this week's rest day was used
);

create table public.plan_tasks (
  id                uuid primary key default gen_random_uuid(),
  student_id        uuid not null references public.profiles(id) on delete cascade,
  plan_date         date not null,
  position          smallint not null,
  kind              text not null check (kind in ('topic_set', 'review', 'diagnostic', 'mock', 'past_questions')),
  exam_id           text references public.exams(id),
  subject_id        text references public.subjects(id),
  topic_id          uuid references public.topics(id),
  question_count    int,
  estimated_minutes int,
  status            text not null default 'todo' check (status in ('todo', 'done', 'skipped', 'moved')),
  session_id        uuid references public.practice_sessions(id) on delete set null,
  unique (student_id, plan_date, position)
);

create table public.predicted_scores (
  student_id  uuid references public.profiles(id) on delete cascade,
  exam_id     text references public.exams(id),
  computed_on date not null,
  score       numeric(5,1) not null,
  primary key (student_id, exam_id, computed_on)
);

-- Server checks each answer against the real correct option and makes
-- sure the session belongs to the same student.
create or replace function public.answers_before_insert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from practice_sessions s
                 where s.id = new.session_id and s.student_id = new.student_id) then
    raise exception 'Session does not belong to this student';
  end if;
  if new.option_id is null then
    new.is_correct := false;
  else
    select o.is_correct into new.is_correct
      from question_options o
     where o.id = new.option_id and o.question_id = new.question_id;
    if not found then
      raise exception 'Option % is not part of question %', new.option_id, new.question_id;
    end if;
  end if;
  return new;
end;
$$;
create trigger answers_before_insert before insert on public.answers
  for each row execute function public.answers_before_insert();

-- Daily totals and the review queue.
create or replace function public.answers_after_insert()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  d date := public.lagos_date(new.answered_at);
begin
  insert into daily_activity (student_id, day, questions_answered, counted_questions, correct_answers)
  values (new.student_id, d, 1,
          case when new.time_ms >= 3000 then 1 else 0 end,
          case when new.is_correct then 1 else 0 end)
  on conflict (student_id, day) do update
     set questions_answered = daily_activity.questions_answered + 1,
         counted_questions  = daily_activity.counted_questions + excluded.counted_questions,
         correct_answers    = daily_activity.correct_answers + excluded.correct_answers;

  if not new.is_correct then
    -- wrong or skipped: back in the queue for tomorrow
    insert into review_queue (student_id, question_id, due_on, step)
    values (new.student_id, new.question_id, d + 1, 0)
    on conflict (student_id, question_id) do update set due_on = excluded.due_on, step = 0;
  else
    -- right: a queued question moves along 1 -> 3 -> 7 days, then leaves the queue
    delete from review_queue
     where student_id = new.student_id and question_id = new.question_id and step >= 2;
    if not found then
      update review_queue
         set due_on = d + case step when 0 then 3 else 7 end,
             step   = step + 1
       where student_id = new.student_id and question_id = new.question_id;
    end if;
  end if;
  return null;
end;
$$;
create trigger answers_after_insert after insert on public.answers
  for each row execute function public.answers_after_insert();

-- Streaks: a day counts once the student finishes a set, a review or a
-- mock. One rest day per week (Monday to Sunday) is allowed, so missing a
-- single day doesn't reset the streak.
create or replace function public.count_streak_day(p_student uuid, p_day date)
returns void language plpgsql security definer set search_path = public as $$
declare
  s streaks%rowtype;
  missed_week date;
begin
  insert into streaks (student_id) values (p_student) on conflict do nothing;
  select * into s from streaks where student_id = p_student for update;

  if s.last_active_day is not null and s.last_active_day >= p_day then
    return;  -- already counted, or a late sync of an older day
  end if;

  missed_week := date_trunc('week', p_day - 1)::date;
  if s.last_active_day = p_day - 1 then
    s.current_days := s.current_days + 1;
  elsif s.last_active_day = p_day - 2 and s.rest_day_week is distinct from missed_week then
    s.current_days  := s.current_days + 1;
    s.rest_day_week := missed_week;
  else
    s.current_days := 1;
  end if;

  update streaks
     set current_days    = s.current_days,
         best_days       = greatest(s.best_days, s.current_days),
         last_active_day = p_day,
         rest_day_week   = s.rest_day_week
   where student_id = p_student;
end;
$$;

-- The streak as it stands today (0 if it has lapsed).
create or replace function public.live_streak(p_student uuid)
returns int language sql stable security definer set search_path = public as $$
  select coalesce((
    select case
             when s.last_active_day is null then 0
             when s.last_active_day >= public.lagos_today() - 1 then s.current_days
             when s.last_active_day = public.lagos_today() - 2
                  and s.rest_day_week is distinct from date_trunc('week', public.lagos_today() - 1)::date
               then s.current_days
             else 0
           end
      from streaks s
     where s.student_id = p_student), 0)
$$;

create or replace function public.sessions_after_finish()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  d date;
begin
  if new.finished_at is not null
     and (tg_op = 'INSERT' or old.finished_at is null) then
    d := public.lagos_date(new.finished_at);
    insert into daily_activity (student_id, day, sessions_finished)
    values (new.student_id, d, 1)
    on conflict (student_id, day) do update
       set sessions_finished = daily_activity.sessions_finished + 1;
    perform public.count_streak_day(new.student_id, d);
  end if;
  return null;
end;
$$;
create trigger sessions_after_finish after insert or update of finished_at on public.practice_sessions
  for each row execute function public.sessions_after_finish();


-- ---------------------------------------------------------------------
-- 7. Payments (written only by the server, from Paystack webhooks)
-- ---------------------------------------------------------------------

create table public.subscriptions (
  id                 uuid primary key default gen_random_uuid(),
  student_id         uuid not null references public.profiles(id) on delete cascade,
  plan               text not null check (plan in ('monthly', 'season', 'single_subject')),
  subject_id         text references public.subjects(id),
  status             text not null check (status in ('active', 'expired', 'cancelled')),
  starts_at          timestamptz not null,
  ends_at            timestamptz not null,
  paystack_reference text unique,
  created_at         timestamptz not null default now(),
  check (plan <> 'single_subject' or subject_id is not null)
);

create or replace function public.has_pro()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from subscriptions
                  where student_id = auth.uid() and status = 'active'
                    and plan in ('monthly', 'season') and now() between starts_at and ends_at)
$$;


-- ---------------------------------------------------------------------
-- 8. Groups, messages, reports, moderation
-- ---------------------------------------------------------------------

create table public.groups (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  age_band          text not null check (age_band in ('under_18', '18_plus')),
  university_id     text references public.universities(id),
  course            text,
  subject_ids       text[],
  exam_year         int,
  slow_mode_seconds int not null default 0,
  created_at        timestamptz not null default now()
);

create table public.group_members (
  group_id   uuid references public.groups(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  role       text not null default 'member' check (role in ('member', 'leader')),
  status     text not null default 'pending_parent' check (status in ('pending_parent', 'active', 'left', 'removed')),
  joined_at  timestamptz not null default now(),
  primary key (group_id, student_id)
);
create index group_members_student on public.group_members (student_id) where status = 'active';

create or replace function public.is_active_member(p_group uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from group_members
                  where group_id = p_group and student_id = auth.uid() and status = 'active')
$$;

create table public.messages (
  id                 uuid primary key default gen_random_uuid(),
  group_id           uuid not null references public.groups(id) on delete cascade,
  sender_id          uuid not null references public.profiles(id) on delete cascade,
  body               text,               -- null when blocked or removed; the original goes to message_archive
  shared_question_id uuid references public.questions(id),
  status             text not null default 'visible' check (status in ('visible', 'blocked', 'removed')),
  blocked_reason     text,
  created_at         timestamptz not null default now()
);
create index messages_group_time on public.messages (group_id, created_at desc);

-- Blocked and removed messages, kept for moderators only (evidence for
-- serious cases). Clear entries older than 90 days with a scheduled job.
create table public.message_archive (
  message_id  uuid primary key references public.messages(id) on delete cascade,
  body        text,
  archived_at timestamptz not null default now(),
  archived_by uuid references auth.users(id)   -- null when blocked automatically
);

create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  message_id  uuid references public.messages(id) on delete set null,
  group_id    uuid references public.groups(id) on delete cascade,
  reporter_id uuid references public.profiles(id) on delete set null,  -- null for automatic reports
  reason      text not null,
  status      text not null default 'open' check (status in ('open', 'actioned', 'dismissed')),
  created_at  timestamptz not null default now(),
  handled_by  uuid references auth.users(id),
  handled_at  timestamptz
);
create index reports_open on public.reports (created_at) where status = 'open';

create table public.moderation_actions (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null references public.profiles(id) on delete cascade,
  moderator_id uuid references auth.users(id),  -- null when automatic
  action       text not null check (action in ('warn', 'mute', 'ban', 'remove_message')),
  message_id   uuid references public.messages(id) on delete set null,
  until        timestamptz,                      -- for mutes; bans have no end
  note         text,
  created_at   timestamptz not null default now()
);

create or replace function public.is_muted(p_student uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from moderation_actions
                  where student_id = p_student
                    and ((action = 'mute' and until > now()) or action = 'ban'))
$$;

-- The message filter. Each rule is a case-insensitive regular expression;
-- add new rules here as you spot ways around the filter.
create table public.filter_rules (
  id      serial primary key,
  reason  text not null check (reason in ('phone_number', 'link', 'social_handle', 'exam_fraud', 'abuse')),
  pattern text not null,
  active  boolean not null default true,
  note    text
);

insert into public.filter_rules (reason, pattern, note) values
  ('phone_number', '(\+?\s*2\s*3\s*4|0)[\s.\-]*[789][\s.\-]*[01]([\s.\-]*\d){8}', 'Nigerian mobile numbers, with or without spaces'),
  ('phone_number', '\d{10,}', 'Any run of 10 or more digits'),
  ('link', '(https?://|www\.|wa\.me|t\.me|bit\.ly|tinyurl)', 'Web links'),
  ('link', '\m[a-z0-9-]+\.(com|ng|net|org|io|me|ly|link|xyz|app)\M', 'Bare domain names'),
  ('social_handle', '@[a-z0-9_.]{3,}', 'Social media handles'),
  ('social_handle', '(whats\s*app|watsapp|wassap|telegram|instagram|\minsta\M|snapchat|\msnap\M|tiktok|facebook|\mfb\M|twitter|\mdm me\M|inbox me|my number|text me|call me|add me on)', 'Moving the chat elsewhere'),
  ('exam_fraud', '(\mexpo\M|\mrunz\M|exam runs|jamb runs|waec runs|neco runs|miracle cent(re|er)|leaked (paper|questions?)|answers? for sale|buy (the )?answers)', 'Exam malpractice offers'),
  ('abuse', '(\mmumu\M|\mode\M|\mstupid\M|\midiot\M|\mfool\M)', 'Starter list of insults; extend with care');

create or replace function public.check_message(p_body text)
returns text language plpgsql stable security definer set search_path = public as $$
declare
  t text := lower(coalesce(p_body, ''));
  r record;
  number_words int;
begin
  for r in select reason, pattern from filter_rules where active order by id loop
    if t ~* r.pattern then
      return r.reason;
    end if;
  end loop;
  -- phone numbers spelled out: "zero eight zero three ..."
  select count(*) into number_words
    from regexp_matches(t, '\m(zero|oh|one|two|three|four|five|six|seven|eight|nine)\M', 'g');
  if number_words >= 7 then
    return 'phone_number';
  end if;
  return null;
end;
$$;

-- Students send messages only through this function, so every message
-- passes the filter. Three blocked messages in 24 hours = muted for a day
-- and an automatic report to the moderators.
create or replace function public.send_message(p_group_id uuid, p_body text, p_shared_question_id uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_sender      uuid := auth.uid();
  v_reason      text;
  v_id          uuid;
  v_slow        int;
  v_last        timestamptz;
  v_blocks      int;
begin
  if v_sender is null then
    raise exception 'Not signed in';
  end if;
  if not public.is_active_member(p_group_id) then
    raise exception 'You are not an active member of this group';
  end if;
  if public.is_muted(v_sender) then
    raise exception 'You cannot send messages right now';
  end if;
  if coalesce(trim(p_body), '') = '' and p_shared_question_id is null then
    raise exception 'Message is empty';
  end if;
  if char_length(coalesce(p_body, '')) > 1000 then
    raise exception 'Message is too long';
  end if;

  select slow_mode_seconds into v_slow from groups where id = p_group_id;
  if v_slow > 0 then
    select max(created_at) into v_last from messages where group_id = p_group_id and sender_id = v_sender;
    if v_last is not null and v_last > now() - make_interval(secs => v_slow) then
      raise exception 'Slow mode is on. Please wait a little before sending again.';
    end if;
  end if;

  v_reason := public.check_message(p_body);

  if v_reason is null then
    insert into messages (group_id, sender_id, body, shared_question_id)
    values (p_group_id, v_sender, p_body, p_shared_question_id)
    returning id into v_id;
    return jsonb_build_object('message_id', v_id, 'status', 'visible');
  end if;

  insert into messages (group_id, sender_id, body, status, blocked_reason)
  values (p_group_id, v_sender, null, 'blocked', v_reason)
  returning id into v_id;
  insert into message_archive (message_id, body) values (v_id, p_body);

  select count(*) into v_blocks
    from messages
   where sender_id = v_sender and status = 'blocked' and created_at > now() - interval '24 hours';
  if v_blocks >= 3 and not public.is_muted(v_sender) then
    insert into moderation_actions (student_id, action, message_id, until, note)
    values (v_sender, 'mute', v_id, now() + interval '24 hours', 'Automatic: 3 blocked messages in 24 hours');
    insert into reports (message_id, group_id, reporter_id, reason)
    values (v_id, p_group_id, null, 'Automatic: repeated blocked messages (' || v_reason || ')');
  end if;

  return jsonb_build_object('message_id', v_id, 'status', 'blocked', 'blocked_reason', v_reason);
end;
$$;

-- Joining a group: same age band only; under-18s wait for a parent.
create or replace function public.join_group(p_group_id uuid)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_me     profiles%rowtype;
  v_group  groups%rowtype;
  v_status text;
begin
  select * into v_me from profiles where id = auth.uid();
  if not found then
    raise exception 'Create your profile first';
  end if;
  select * into v_group from groups where id = p_group_id;
  if not found then
    raise exception 'Group not found';
  end if;
  if v_group.age_band <> v_me.age_band then
    raise exception 'This group is not open to you';
  end if;
  if public.is_muted(v_me.id) then
    raise exception 'You cannot join groups right now';
  end if;

  if v_me.age_band = 'under_18'
     and not exists (select 1 from parent_consents where student_id = v_me.id and status = 'approved') then
    v_status := 'pending_parent';
  else
    v_status := 'active';
  end if;

  insert into group_members (group_id, student_id, status)
  values (p_group_id, v_me.id, v_status)
  on conflict (group_id, student_id) do update
     set status = case when group_members.status = 'removed' then 'removed' else excluded.status end;

  return (select gm.status from group_members gm where gm.group_id = p_group_id and gm.student_id = v_me.id);
end;
$$;

create or replace function public.leave_group(p_group_id uuid)
returns void language sql security definer set search_path = public as $$
  update group_members set status = 'left'
   where group_id = p_group_id and student_id = auth.uid() and status in ('active', 'pending_parent')
$$;

-- When a parent approves, waiting group requests become active.
create or replace function public.consent_after_approve()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'approved' and old.status is distinct from 'approved' then
    update group_members set status = 'active'
     where student_id = new.student_id and status = 'pending_parent';
  end if;
  return null;
end;
$$;
create trigger consent_after_approve after update of status on public.parent_consents
  for each row execute function public.consent_after_approve();

-- Moderators act on a message: warn, remove it, mute or ban the sender.
create or replace function public.moderate_message(p_message_id uuid, p_action text, p_note text default null, p_mute_hours int default 24)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_msg messages%rowtype;
begin
  if not public.has_staff_role(array['moderator', 'admin']) then
    raise exception 'Moderators only';
  end if;
  if p_action not in ('warn', 'remove_message', 'mute', 'ban') then
    raise exception 'Unknown action %', p_action;
  end if;
  select * into v_msg from messages where id = p_message_id for update;
  if not found then
    raise exception 'Message not found';
  end if;

  if p_action <> 'warn' and v_msg.status = 'visible' then
    insert into message_archive (message_id, body, archived_by)
    values (v_msg.id, v_msg.body, auth.uid())
    on conflict (message_id) do nothing;
    update messages set status = 'removed', body = null, shared_question_id = null where id = v_msg.id;
  end if;

  insert into moderation_actions (student_id, moderator_id, action, message_id, until, note)
  values (v_msg.sender_id, auth.uid(), p_action, v_msg.id,
          case when p_action = 'mute' then now() + make_interval(hours => p_mute_hours) end,
          p_note);

  if p_action = 'ban' then
    update group_members set status = 'removed' where student_id = v_msg.sender_id;
  end if;

  update reports set status = 'actioned', handled_by = auth.uid(), handled_at = now()
   where message_id = v_msg.id and status = 'open';
end;
$$;

-- Group suggestions, with the reason each one matched.
create or replace function public.suggested_groups(p_limit int default 10)
returns table (group_id uuid, name text, members bigint, reason text)
language sql stable security definer set search_path = public as $$
  with me as (
    select * from profiles where id = auth.uid()
  ),
  my_subjects as (
    select array_agg(subject_id order by subject_id) as ids
      from student_subjects where student_id = auth.uid() and exam_id = 'UTME'
  ),
  candidates as (
    select g.*,
           (g.subject_ids is not null and ms.ids is not null
            and g.subject_ids @> ms.ids and ms.ids @> g.subject_ids) as same_subjects
      from groups g, me, my_subjects ms
     where g.age_band = me.age_band
       and (g.exam_year is null or g.exam_year = me.exam_year)
       and not exists (select 1 from group_members gm where gm.group_id = g.id and gm.student_id = me.id)
  )
  select c.id,
         c.name,
         (select count(*) from group_members gm where gm.group_id = c.id and gm.status = 'active'),
         case
           when c.university_id = me.target_university_id and c.course = me.target_course then 'Same school and course'
           when c.course = me.target_course and c.same_subjects then 'Same course and subjects'
           when c.course = me.target_course then 'Same career path'
           when c.same_subjects then 'Same subjects'
           when c.university_id = me.target_university_id then 'Same first-choice school'
         end
    from candidates c, me
   where c.course = me.target_course or c.university_id = me.target_university_id or c.same_subjects
   order by 3 desc
   limit p_limit
$$;


-- ---------------------------------------------------------------------
-- 9. Quiz battles
-- ---------------------------------------------------------------------

create table public.battles (
  id                   uuid primary key default gen_random_uuid(),
  group_id             uuid not null references public.groups(id) on delete cascade,
  subject_id           text not null references public.subjects(id),
  starts_at            timestamptz not null,
  seconds_per_question int  not null default 20 check (seconds_per_question between 5 and 120),
  reveal_seconds       int  not null default 5,   -- pause between questions to show the answer
  question_ids         uuid[] not null check (cardinality(question_ids) between 3 and 20),
  created_by           uuid references public.profiles(id),
  created_at           timestamptz not null default now()
);

create table public.battle_answers (
  battle_id      uuid references public.battles(id) on delete cascade,
  student_id     uuid references public.profiles(id) on delete cascade,
  question_index int  not null,
  option_id      uuid references public.question_options(id),
  is_correct     boolean not null,
  time_ms        int  not null,
  points         int  not null,
  answered_at    timestamptz not null default now(),
  primary key (battle_id, student_id, question_index)
);

-- question i (0-based) is open from window_start for seconds_per_question,
-- then its answer is revealed for reveal_seconds.
create or replace function public.battle_window_start(p_starts_at timestamptz, p_seconds_per_question int, p_reveal_seconds int, p_index int)
returns timestamptz language sql immutable as $$
  select p_starts_at + make_interval(secs => p_index * (p_seconds_per_question + p_reveal_seconds))
$$;

create or replace function public.submit_battle_answer(p_battle_id uuid, p_index int, p_option_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  b         battles%rowtype;
  v_ms      int;
  v_qid     uuid;
  v_correct boolean;
  v_points  int;
  v_rows    int;
begin
  select * into b from battles where id = p_battle_id;
  if not found then
    raise exception 'Battle not found';
  end if;
  if not public.is_active_member(b.group_id) then
    raise exception 'Join the group to play';
  end if;
  if p_index < 0 or p_index >= cardinality(b.question_ids) then
    raise exception 'No such question';
  end if;

  v_ms := floor(extract(epoch from (now() - public.battle_window_start(b.starts_at, b.seconds_per_question, b.reveal_seconds, p_index))) * 1000);
  if v_ms < 0 or v_ms > b.seconds_per_question * 1000 then
    raise exception 'This question is not open';
  end if;

  v_qid := b.question_ids[p_index + 1];
  select is_correct into v_correct from question_options where id = p_option_id and question_id = v_qid;
  if not found then
    raise exception 'That option is not part of this question';
  end if;

  -- correct answers earn 100 points plus up to 100 more for speed
  v_points := case when v_correct
                   then 100 + round(100 * (1 - v_ms::numeric / (b.seconds_per_question * 1000)))::int
                   else 0 end;

  insert into battle_answers (battle_id, student_id, question_index, option_id, is_correct, time_ms, points)
  values (p_battle_id, auth.uid(), p_index, p_option_id, v_correct, v_ms, v_points)
  on conflict do nothing;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    raise exception 'You already answered this question';
  end if;

  -- correctness stays hidden until the question closes for everyone
  return jsonb_build_object('locked_in', true);
end;
$$;

-- The correct option for a question, only once it has closed.
create or replace function public.battle_reveal(p_battle_id uuid, p_index int)
returns uuid language plpgsql stable security definer set search_path = public as $$
declare
  b battles%rowtype;
  v_option uuid;
begin
  select * into b from battles where id = p_battle_id;
  if not found or not public.is_active_member(b.group_id) then
    raise exception 'Battle not found';
  end if;
  if p_index < 0 or p_index >= cardinality(b.question_ids) then
    raise exception 'No such question';
  end if;
  if now() < public.battle_window_start(b.starts_at, b.seconds_per_question, b.reveal_seconds, p_index)
             + make_interval(secs => b.seconds_per_question) then
    raise exception 'Not revealed yet';
  end if;
  select o.id into v_option from question_options o
   where o.question_id = b.question_ids[p_index + 1] and o.is_correct;
  return v_option;
end;
$$;

-- Live standings, counting only questions that have closed.
create or replace function public.battle_scores(p_battle_id uuid)
returns table (rank bigint, display_name text, points bigint, correct bigint, is_me boolean)
language sql stable security definer set search_path = public as $$
  with b as (
    select * from battles where id = p_battle_id and public.is_active_member(group_id)
  ),
  closed as (
    select ba.* from battle_answers ba, b
     where ba.battle_id = b.id
       and now() >= public.battle_window_start(b.starts_at, b.seconds_per_question, b.reveal_seconds, ba.question_index)
                    + make_interval(secs => b.seconds_per_question)
  ),
  totals as (
    select c.student_id, sum(c.points) as points, count(*) filter (where c.is_correct) as correct
      from closed c group by c.student_id
  )
  select rank() over (order by t.points desc),
         p.first_name || coalesce(' ' || p.last_initial || '.', ''),
         t.points, t.correct, t.student_id = auth.uid()
    from totals t join profiles p on p.id = t.student_id
   order by 1, 2
$$;


-- ---------------------------------------------------------------------
-- 10. Leaderboards
--     board: 'streak' (current streak) or 'questions' (this week, answers
--     that took 3+ seconds). scope: 'everyone', 'course' or 'groups'.
-- ---------------------------------------------------------------------

create or replace function public.leaderboard_value(p_student uuid, p_board text)
returns int language sql stable security definer set search_path = public as $$
  select case when p_board = 'streak' then public.live_streak(p_student)
              else coalesce((select sum(d.counted_questions)::int from daily_activity d
                              where d.student_id = p_student and d.day >= public.lagos_week_start()), 0)
         end
$$;

create or replace function public.leaderboard_pool(p_scope text)
returns setof public.profiles language sql stable security definer set search_path = public as $$
  select p.* from profiles p
   where p.show_on_leaderboards
     and (p_scope = 'everyone'
          or (p_scope = 'course'
              and p.target_course is not null
              and p.target_course = (select target_course from profiles where id = auth.uid()))
          or (p_scope = 'groups'
              and exists (select 1 from group_members a join group_members b on a.group_id = b.group_id
                           where a.student_id = auth.uid() and a.status = 'active'
                             and b.student_id = p.id and b.status = 'active')))
$$;

create or replace function public.leaderboard(p_board text, p_scope text default 'everyone', p_limit int default 8)
returns table (rank bigint, display_name text, value int, is_me boolean)
language sql stable security definer set search_path = public as $$
  with scored as (
    select p.id,
           p.first_name || coalesce(' ' || p.last_initial || '.', '') as display_name,
           public.leaderboard_value(p.id, p_board) as value
      from public.leaderboard_pool(p_scope) p
  )
  select rank() over (order by value desc), display_name, value, id = auth.uid()
    from scored
   where value > 0
   order by 1, 2
   limit least(p_limit, 50)
$$;

-- Your own rank, shown even if you hide yourself from others.
create or replace function public.my_leaderboard_rank(p_board text, p_scope text default 'everyone')
returns table (rank bigint, value int)
language sql stable security definer set search_path = public as $$
  with mine as (select public.leaderboard_value(auth.uid(), p_board) as v)
  select 1 + (select count(*) from public.leaderboard_pool(p_scope) p
               where p.id <> auth.uid() and public.leaderboard_value(p.id, p_board) > mine.v),
         mine.v
    from mine
$$;


-- ---------------------------------------------------------------------
-- 11. Row Level Security
-- ---------------------------------------------------------------------

alter table public.exams              enable row level security;
alter table public.subjects           enable row level security;
alter table public.universities       enable row level security;
alter table public.staff              enable row level security;
alter table public.syllabus_versions  enable row level security;
alter table public.syllabus_sections  enable row level security;
alter table public.topics             enable row level security;
alter table public.syllabus_topics    enable row level security;
alter table public.questions          enable row level security;
alter table public.question_exams     enable row level security;
alter table public.question_options   enable row level security;
alter table public.explanations       enable row level security;
alter table public.content_packs      enable row level security;
alter table public.profiles           enable row level security;
alter table public.parent_consents    enable row level security;
alter table public.student_exams      enable row level security;
alter table public.student_subjects   enable row level security;
alter table public.practice_sessions  enable row level security;
alter table public.answers            enable row level security;
alter table public.review_queue       enable row level security;
alter table public.daily_activity     enable row level security;
alter table public.streaks            enable row level security;
alter table public.plan_tasks         enable row level security;
alter table public.predicted_scores   enable row level security;
alter table public.subscriptions      enable row level security;
alter table public.groups             enable row level security;
alter table public.group_members      enable row level security;
alter table public.messages           enable row level security;
alter table public.message_archive    enable row level security;
alter table public.reports            enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.filter_rules       enable row level security;
alter table public.battles            enable row level security;
alter table public.battle_answers     enable row level security;

-- Reference data and published syllabus: any signed-in user can read;
-- admins and editors write.
create policy "read exams"        on public.exams        for select to authenticated using (true);
create policy "read subjects"     on public.subjects     for select to authenticated using (true);
create policy "read universities" on public.universities for select to authenticated using (true);
create policy "edit exams"        on public.exams        for all to authenticated using (public.has_staff_role(array['admin'])) with check (public.has_staff_role(array['admin']));
create policy "edit subjects"     on public.subjects     for all to authenticated using (public.has_staff_role(array['admin'])) with check (public.has_staff_role(array['admin']));
create policy "edit universities" on public.universities for all to authenticated using (public.has_staff_role(array['admin','editor'])) with check (public.has_staff_role(array['admin','editor']));

create policy "see own staff row" on public.staff for select to authenticated using (user_id = auth.uid() or public.has_staff_role(array['admin']));
create policy "admins manage staff" on public.staff for all to authenticated using (public.has_staff_role(array['admin'])) with check (public.has_staff_role(array['admin']));

create policy "read published syllabus" on public.syllabus_versions for select to authenticated
  using (published or public.has_staff_role(array['admin','editor','reviewer','writer']));
create policy "read syllabus sections" on public.syllabus_sections for select to authenticated
  using (exists (select 1 from public.syllabus_versions v where v.id = syllabus_version_id
                  and (v.published or public.has_staff_role(array['admin','editor','reviewer','writer']))));
create policy "read topics" on public.topics for select to authenticated using (true);
create policy "read syllabus topics" on public.syllabus_topics for select to authenticated using (true);
create policy "edit syllabus versions" on public.syllabus_versions for all to authenticated using (public.has_staff_role(array['admin','editor'])) with check (public.has_staff_role(array['admin','editor']));
create policy "edit syllabus sections" on public.syllabus_sections for all to authenticated using (public.has_staff_role(array['admin','editor'])) with check (public.has_staff_role(array['admin','editor']));
create policy "edit topics" on public.topics for all to authenticated using (public.has_staff_role(array['admin','editor'])) with check (public.has_staff_role(array['admin','editor']));
create policy "edit syllabus topics" on public.syllabus_topics for all to authenticated using (public.has_staff_role(array['admin','editor'])) with check (public.has_staff_role(array['admin','editor']));

-- Questions: students see live ones; the content team sees and edits all.
create policy "read live questions" on public.questions for select to authenticated
  using (status = 'live' or public.has_staff_role(array['admin','editor','reviewer','writer']));
create policy "content team writes questions" on public.questions for insert to authenticated
  with check (public.has_staff_role(array['admin','editor','reviewer','writer']));
create policy "content team edits questions" on public.questions for update to authenticated
  using (public.has_staff_role(array['admin','editor','reviewer']) or (author_id = auth.uid() and status in ('draft','in_review')))
  with check (public.has_staff_role(array['admin','editor','reviewer']) or (author_id = auth.uid() and status in ('draft','in_review')));
create policy "admins delete questions" on public.questions for delete to authenticated using (public.has_staff_role(array['admin']));

create policy "read question exams" on public.question_exams for select to authenticated using (true);
create policy "edit question exams" on public.question_exams for all to authenticated
  using (public.has_staff_role(array['admin','editor','reviewer','writer'])) with check (public.has_staff_role(array['admin','editor','reviewer','writer']));

create policy "read options of visible questions" on public.question_options for select to authenticated
  using (exists (select 1 from public.questions q where q.id = question_id));
create policy "edit options" on public.question_options for all to authenticated
  using (public.has_staff_role(array['admin','editor','reviewer','writer'])) with check (public.has_staff_role(array['admin','editor','reviewer','writer']));

create policy "read explanations of visible questions" on public.explanations for select to authenticated
  using (exists (select 1 from public.questions q where q.id = question_id));
create policy "edit explanations" on public.explanations for all to authenticated
  using (public.has_staff_role(array['admin','editor','reviewer','writer'])) with check (public.has_staff_role(array['admin','editor','reviewer','writer']));

create policy "read published packs" on public.content_packs for select to authenticated
  using (published_at is not null or public.has_staff_role(array['admin','editor']));
create policy "edit packs" on public.content_packs for all to authenticated
  using (public.has_staff_role(array['admin','editor'])) with check (public.has_staff_role(array['admin','editor']));

-- Students' own data.
create policy "own profile: read"   on public.profiles for select to authenticated using (id = auth.uid() or public.has_staff_role(array['admin','moderator']));
create policy "own profile: create" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "own profile: update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "own consents: read"    on public.parent_consents for select to authenticated using (student_id = auth.uid());
create policy "own consents: request" on public.parent_consents for insert to authenticated with check (student_id = auth.uid() and status = 'pending');

create policy "own exams"    on public.student_exams    for all to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "own subjects" on public.student_subjects for all to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());

create policy "own sessions: read"   on public.practice_sessions for select to authenticated using (student_id = auth.uid());
create policy "own sessions: create" on public.practice_sessions for insert to authenticated with check (student_id = auth.uid());
create policy "own sessions: update" on public.practice_sessions for update to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());

create policy "own answers: read"   on public.answers for select to authenticated using (student_id = auth.uid());
create policy "own answers: create" on public.answers for insert to authenticated with check (student_id = auth.uid());

create policy "own review queue"     on public.review_queue     for select to authenticated using (student_id = auth.uid());
create policy "own daily activity"   on public.daily_activity   for select to authenticated using (student_id = auth.uid());
create policy "own streak"           on public.streaks          for select to authenticated using (student_id = auth.uid());
create policy "own predicted scores" on public.predicted_scores for select to authenticated using (student_id = auth.uid());
create policy "own subscriptions"    on public.subscriptions    for select to authenticated using (student_id = auth.uid());
create policy "own plan"             on public.plan_tasks       for all    to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());

-- Groups: you see groups in your own age band (for suggestions) and the
-- groups you belong to.
create policy "see groups in my age band" on public.groups for select to authenticated
  using (age_band = (select p.age_band from public.profiles p where p.id = auth.uid())
         or public.has_staff_role(array['admin','moderator']));
create policy "staff manage groups" on public.groups for all to authenticated
  using (public.has_staff_role(array['admin','moderator'])) with check (public.has_staff_role(array['admin','moderator']));

create policy "see members of my groups" on public.group_members for select to authenticated
  using (student_id = auth.uid() or public.is_active_member(group_id) or public.has_staff_role(array['admin','moderator']));
create policy "staff manage members" on public.group_members for all to authenticated
  using (public.has_staff_role(array['admin','moderator'])) with check (public.has_staff_role(array['admin','moderator']));

-- Messages: members read their groups' messages; nobody inserts directly
-- (use send_message) and students never update or delete.
create policy "members read messages" on public.messages for select to authenticated
  using (public.is_active_member(group_id) or public.has_staff_role(array['admin','moderator']));

create policy "moderators read archive" on public.message_archive for select to authenticated
  using (public.has_staff_role(array['admin','moderator']));

create policy "members report messages" on public.reports for insert to authenticated
  with check (reporter_id = auth.uid() and public.is_active_member(group_id));
create policy "moderators see reports" on public.reports for select to authenticated
  using (public.has_staff_role(array['admin','moderator']));
create policy "moderators handle reports" on public.reports for update to authenticated
  using (public.has_staff_role(array['admin','moderator'])) with check (public.has_staff_role(array['admin','moderator']));

create policy "see own moderation" on public.moderation_actions for select to authenticated
  using (student_id = auth.uid() or public.has_staff_role(array['admin','moderator']));
create policy "moderators act" on public.moderation_actions for insert to authenticated
  with check (public.has_staff_role(array['admin','moderator']));

create policy "moderators read filter" on public.filter_rules for select to authenticated
  using (public.has_staff_role(array['admin','moderator']));
create policy "admins edit filter" on public.filter_rules for all to authenticated
  using (public.has_staff_role(array['admin'])) with check (public.has_staff_role(array['admin']));

-- Battles: members see their groups' battles; group leaders and staff
-- schedule them. Answers are only reachable through the functions above.
create policy "members see battles" on public.battles for select to authenticated
  using (public.is_active_member(group_id) or public.has_staff_role(array['admin','moderator']));
create policy "leaders schedule battles" on public.battles for insert to authenticated
  with check (public.has_staff_role(array['admin','moderator'])
              or exists (select 1 from public.group_members gm
                          where gm.group_id = battles.group_id and gm.student_id = auth.uid()
                            and gm.status = 'active' and gm.role = 'leader'));
create policy "see own battle answers" on public.battle_answers for select to authenticated
  using (student_id = auth.uid());


-- ---------------------------------------------------------------------
-- 12. Column-level protection: the correct answer is never readable
--     straight from the table (offline packs carry it instead), so quiz
--     battles can't be cheated by querying the database.
-- ---------------------------------------------------------------------

revoke select on public.question_options from anon, authenticated;
grant select (id, question_id, label, text_md) on public.question_options to authenticated;

revoke all on public.message_archive from anon;
revoke all on public.filter_rules from anon;

-- Functions: signed-in users only (not anonymous visitors), and the
-- internal ones can't be called directly at all.
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated, service_role;
revoke execute on function public.count_streak_day(uuid, date) from authenticated;
revoke execute on function public.check_message(text) from authenticated;


-- ---------------------------------------------------------------------
-- 13. Realtime: live group chat and battle updates
-- ---------------------------------------------------------------------

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.messages;
    alter publication supabase_realtime add table public.battles;
  end if;
end;
$$;
