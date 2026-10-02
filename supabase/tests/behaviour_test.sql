-- Behaviour tests. Run after supabase_stub.sql, the migration, seed.sql and seed_generated.sql.
-- Each block acts as a user (set role + request.jwt.claim.sub) and checks
-- what that user can and cannot do. Any failed check stops the run.
\set ON_ERROR_STOP 1
\set QUIET 1

-- People
insert into auth.users (id) values
  ('11111111-1111-1111-1111-111111111111'),  -- Tobi, under 18
  ('22222222-2222-2222-2222-222222222222'),  -- Kemi, under 18
  ('33333333-3333-3333-3333-333333333333'),  -- Adult repeater, 18+
  ('44444444-4444-4444-4444-444444444444'),  -- writer
  ('55555555-5555-5555-5555-555555555555'),  -- reviewer
  ('66666666-6666-6666-6666-666666666666');  -- moderator
insert into public.staff (user_id, role) values
  ('44444444-4444-4444-4444-444444444444', 'writer'),
  ('55555555-5555-5555-5555-555555555555', 'reviewer'),
  ('66666666-6666-6666-6666-666666666666', 'moderator');

\echo '--- 1. Content: the two-teacher rule'
-- the writer wrote the sample question
update public.questions set author_id = '44444444-4444-4444-4444-444444444444'
 where id = 'd0000000-0000-0000-0000-000000000001';
do $$ begin
  begin
    update public.questions set reviewer_id = author_id where id = 'd0000000-0000-0000-0000-000000000001';
    raise exception 'EXPECTED FAILURE';
  exception when check_violation then
    raise notice 'ok: a question''s reviewer can never be its author';
  end;
end $$;
set role authenticated;
set request.jwt.claim.sub = '44444444-4444-4444-4444-444444444444';  -- writer
do $$ begin
  assert (select count(*) from public.questions where status = 'draft' and author_id = auth.uid()) = 1;
  raise notice 'ok: the writer can see their draft';
end $$;
do $$ begin
  begin
    update public.questions set status = 'live', reviewer_id = '44444444-4444-4444-4444-444444444444'
     where id = 'd0000000-0000-0000-0000-000000000001';
    raise exception 'EXPECTED FAILURE';
  exception when others then
    if sqlerrm = 'EXPECTED FAILURE' then raise; end if;
    raise notice 'ok: writer cannot approve own question (%)', sqlerrm;
  end;
end $$;
set request.jwt.claim.sub = '55555555-5555-5555-5555-555555555555';  -- reviewer
update public.questions set status = 'live', reviewer_id = '55555555-5555-5555-5555-555555555555'
 where id = 'd0000000-0000-0000-0000-000000000001';
do $$ begin
  assert (select status from public.questions where id = 'd0000000-0000-0000-0000-000000000001') = 'live';
  raise notice 'ok: reviewer put the question live';
end $$;
reset role;

\echo '--- 2. Profiles and the age-band lock'
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
insert into public.profiles (id, first_name, last_initial, class_level, age_band, target_university_id, target_course, exam_year)
values ('11111111-1111-1111-1111-111111111111', 'Tobi', 'A', 'SS3', 'under_18', 'unilag', 'Mechanical Engineering', 2027);
insert into public.student_subjects (student_id, exam_id, subject_id) values
  ('11111111-1111-1111-1111-111111111111', 'UTME', 'english'),
  ('11111111-1111-1111-1111-111111111111', 'UTME', 'mathematics'),
  ('11111111-1111-1111-1111-111111111111', 'UTME', 'physics'),
  ('11111111-1111-1111-1111-111111111111', 'UTME', 'chemistry');
do $$ begin
  begin
    update public.profiles set age_band = '18_plus' where id = auth.uid();
    raise exception 'EXPECTED FAILURE';
  exception when others then
    if sqlerrm = 'EXPECTED FAILURE' then raise; end if;
    raise notice 'ok: student cannot change own age band (%)', sqlerrm;
  end;
end $$;
do $$ begin
  begin
    insert into public.profiles (id, first_name, age_band) values ('22222222-2222-2222-2222-222222222222', 'Fake', 'under_18');
    raise exception 'EXPECTED FAILURE';
  exception when others then
    if sqlerrm = 'EXPECTED FAILURE' then raise; end if;
    raise notice 'ok: cannot create a profile for someone else (%)', sqlerrm;
  end;
end $$;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
insert into public.profiles (id, first_name, last_initial, class_level, age_band, target_university_id, target_course, exam_year)
values ('22222222-2222-2222-2222-222222222222', 'Kemi', 'A', 'SS3', 'under_18', 'unilag', 'Mechanical Engineering', 2027);
set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
insert into public.profiles (id, first_name, last_initial, class_level, age_band, target_course, exam_year)
values ('33333333-3333-3333-3333-333333333333', 'Dayo', 'K', 'Finished school', '18_plus', 'Mechanical Engineering', 2027);
reset role;

\echo '--- 3. The correct answer is hidden from the table'
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$ begin
  begin
    perform is_correct from public.question_options limit 1;
    raise exception 'EXPECTED FAILURE';
  exception when others then
    if sqlerrm = 'EXPECTED FAILURE' then raise; end if;
    raise notice 'ok: students cannot read is_correct (%)', sqlerrm;
  end;
end $$;
do $$ begin
  assert (select count(*) from public.question_options where question_id = 'd0000000-0000-0000-0000-000000000001') = 4;
  raise notice 'ok: students can read the option texts';
end $$;
reset role;

\echo '--- 4. Practice: server marks answers, fills the review queue, counts the streak'
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
insert into public.practice_sessions (id, student_id, kind, subject_id, topic_id, started_at)
values ('aaaaaaa1-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'topic_set', 'chemistry',
        'c0000000-0000-0000-0000-000000000042', now() - interval '10 minutes');
-- wrong answer (C = +6), but the phone claims it was correct: the server ignores that
insert into public.answers (id, session_id, student_id, question_id, option_id, is_correct, time_ms, answered_at)
values ('bbbbbbb1-0000-0000-0000-000000000001', 'aaaaaaa1-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
        'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000003', true, 12000, now() - interval '9 minutes');
do $$ begin
  assert (select is_correct from public.answers where id = 'bbbbbbb1-0000-0000-0000-000000000001') = false;
  assert (select step from public.review_queue where question_id = 'd0000000-0000-0000-0000-000000000001') = 0;
  assert (select due_on from public.review_queue where question_id = 'd0000000-0000-0000-0000-000000000001') = public.lagos_today() + 1;
  raise notice 'ok: wrong answer marked wrong and queued for tomorrow';
end $$;
-- right answer, given too fast to count for the leaderboard
insert into public.answers (id, session_id, student_id, question_id, option_id, time_ms, answered_at)
values ('bbbbbbb1-0000-0000-0000-000000000002', 'aaaaaaa1-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
        'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000004', 1500, now() - interval '8 minutes');
-- right answer, counted
insert into public.answers (id, session_id, student_id, question_id, option_id, time_ms, answered_at)
values ('bbbbbbb1-0000-0000-0000-000000000003', 'aaaaaaa1-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
        'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000004', 9000, now() - interval '7 minutes');
do $$ begin
  assert (select is_correct from public.answers where id = 'bbbbbbb1-0000-0000-0000-000000000003') = true;
  assert (select step from public.review_queue where question_id = 'd0000000-0000-0000-0000-000000000001') = 2;
  assert (select questions_answered from public.daily_activity where day = public.lagos_today()) = 3;
  assert (select counted_questions from public.daily_activity where day = public.lagos_today()) = 2;
  raise notice 'ok: right answers move the question along the queue; fast answers are not counted';
end $$;
-- re-sending the same answer after a bad connection does nothing harmful
do $$ begin
  begin
    insert into public.answers (id, session_id, student_id, question_id, option_id, time_ms, answered_at)
    values ('bbbbbbb1-0000-0000-0000-000000000003', 'aaaaaaa1-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
            'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000004', 9000, now());
    raise exception 'EXPECTED FAILURE';
  exception when unique_violation then
    raise notice 'ok: duplicate answer rejected (the app can treat this as already saved)';
  end;
end $$;
update public.practice_sessions set finished_at = now(), correct_count = 2, question_count = 3
 where id = 'aaaaaaa1-0000-0000-0000-000000000001';
do $$ begin
  assert (select current_days from public.streaks where student_id = auth.uid()) = 1;
  assert public.live_streak(auth.uid()) = 1;
  raise notice 'ok: finishing a set starts the streak';
end $$;
-- cannot write answers into someone else's name
do $$ begin
  begin
    insert into public.answers (id, session_id, student_id, question_id, option_id, time_ms, answered_at)
    values (gen_random_uuid(), 'aaaaaaa1-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222',
            'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000004', 9000, now());
    raise exception 'EXPECTED FAILURE';
  exception when others then
    if sqlerrm = 'EXPECTED FAILURE' then raise; end if;
    raise notice 'ok: cannot answer as another student (%)', sqlerrm;
  end;
end $$;
reset role;

\echo '--- 5. Streak rules: one rest day a week'
do $$
declare s uuid := '22222222-2222-2222-2222-222222222222';
begin
  perform public.count_streak_day(s, date '2026-10-05');  -- Mon
  perform public.count_streak_day(s, date '2026-10-06');  -- Tue  -> 2
  assert (select current_days from public.streaks where student_id = s) = 2;
  perform public.count_streak_day(s, date '2026-10-08');  -- Thu, missed Wed: rest day -> 3
  assert (select current_days from public.streaks where student_id = s) = 3;
  perform public.count_streak_day(s, date '2026-10-10');  -- Sat, missed Fri, rest day already used -> 1
  assert (select current_days from public.streaks where student_id = s) = 1;
  perform public.count_streak_day(s, date '2026-10-11');  -- Sun -> 2
  perform public.count_streak_day(s, date '2026-10-13');  -- Tue, missed Mon of a NEW week: rest day -> 3
  assert (select current_days from public.streaks where student_id = s) = 3;
  assert (select best_days from public.streaks where student_id = s) = 3;
  perform public.count_streak_day(s, date '2026-10-13');  -- same day twice changes nothing
  assert (select current_days from public.streaks where student_id = s) = 3;
  raise notice 'ok: streak counting, rest days and resets behave';
  -- reset Kemi for the leaderboard tests
  update public.streaks set current_days = 9, best_days = 9, last_active_day = public.lagos_today(), rest_day_week = null where student_id = s;
end $$;

\echo '--- 6. Groups: age bands and parent approval'
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$ begin
  assert public.join_group('f0000000-0000-0000-0000-000000000001') = 'pending_parent';
  raise notice 'ok: under-18 waits for a parent before joining';
end $$;
insert into public.parent_consents (student_id, parent_contact) values ('11111111-1111-1111-1111-111111111111', '+2348000000000');
reset role;
update public.parent_consents set status = 'approved', decided_at = now()
 where student_id = '11111111-1111-1111-1111-111111111111';  -- done by the server when the parent taps the link
insert into public.parent_consents (student_id, parent_contact, status, decided_at)
values ('22222222-2222-2222-2222-222222222222', '+2348000000001', 'approved', now());
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$ begin
  assert (select status from public.group_members where student_id = auth.uid()
           and group_id = 'f0000000-0000-0000-0000-000000000001') = 'active';
  raise notice 'ok: parent approval activates the membership';
end $$;
do $$
declare r record; n int := 0;
begin
  for r in select * from public.suggested_groups() loop
    n := n + 1;
    raise notice '   suggestion: % | % members | %', r.name, r.members, r.reason;
  end loop;
  assert n = 3, 'expected 3 suggestions';
  assert not exists (select 1 from public.suggested_groups() where name like '%repeaters%');
  raise notice 'ok: suggestions skip joined groups and adult groups';
end $$;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
do $$ begin
  assert public.join_group('f0000000-0000-0000-0000-000000000001') = 'active';
end $$;
set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
do $$ begin
  begin
    perform public.join_group('f0000000-0000-0000-0000-000000000001');
    raise exception 'EXPECTED FAILURE';
  exception when others then
    if sqlerrm = 'EXPECTED FAILURE' then raise; end if;
    raise notice 'ok: adult cannot join an under-18 group (%)', sqlerrm;
  end;
  assert (select count(*) from public.groups where age_band = 'under_18') = 0;
  raise notice 'ok: adult cannot even see under-18 groups';
end $$;
reset role;

\echo '--- 7. Messages: the filter, auto-mute and who can read what'
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$
declare r jsonb;
begin
  r := public.send_message('f0000000-0000-0000-0000-000000000001', 'Count the oxygens. 4 x -2 = -8, so Mn is +7. Answer for Q14 is 0.9030');
  assert r->>'status' = 'visible', r::text;
  r := public.send_message('f0000000-0000-0000-0000-000000000001', 'We wrote UTME in 2023 2024 2025 and passed');
  assert r->>'status' = 'visible', r::text;
  r := public.send_message('f0000000-0000-0000-0000-000000000001', 'call me 0803 123 4567');
  assert r->>'blocked_reason' = 'phone_number', r::text;
  r := public.send_message('f0000000-0000-0000-0000-000000000001', 'add me on whatsapp abeg');
  assert r->>'blocked_reason' = 'social_handle', r::text;
  r := public.send_message('f0000000-0000-0000-0000-000000000001', 'zero eight zero three one two three four five six seven');
  assert r->>'blocked_reason' = 'phone_number', r::text;
  raise notice 'ok: normal maths and years pass; phone numbers, spelled-out numbers and "add me on WhatsApp" are blocked';
  begin
    perform public.send_message('f0000000-0000-0000-0000-000000000001', 'hello');
    raise exception 'EXPECTED FAILURE';
  exception when others then
    if sqlerrm = 'EXPECTED FAILURE' then raise; end if;
    raise notice 'ok: 3 blocked messages = muted for 24 hours (%)', sqlerrm;
  end;
end $$;
reset role;
do $$ begin
  assert public.check_message('who has expo for jamb?') = 'exam_fraud';
  assert public.check_message('visit www.example.com') = 'link';
  assert public.check_message('my ig is @tobi_studies') = 'social_handle';
  assert public.check_message('+234 803 123 4567') = 'phone_number';
  assert public.check_message('Is the answer +7 or +6?') is null;
  assert public.check_message('See page 234 of the textbook') is null;
  raise notice 'ok: filter catches fraud, links and handles, and leaves normal study talk alone';
end $$;
set role authenticated;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';  -- Kemi, a member
do $$ begin
  assert (select count(*) from public.messages) = 5;
  assert (select count(*) from public.messages where status = 'blocked' and body is not null) = 0;
  assert (select count(*) from public.message_archive) = 0;
  raise notice 'ok: members see blocked notices but never the blocked text';
end $$;
set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';  -- not a member
do $$ begin
  assert (select count(*) from public.messages) = 0;
  raise notice 'ok: non-members see no messages';
end $$;
set request.jwt.claim.sub = '66666666-6666-6666-6666-666666666666';  -- moderator
do $$
declare v uuid;
begin
  assert (select count(*) from public.reports where status = 'open') = 1;
  assert (select count(*) from public.message_archive) = 3;
  select id into v from public.messages where status = 'visible' order by created_at limit 1;
  perform public.moderate_message(v, 'remove_message', 'Test removal');
  assert (select body from public.messages where id = v) is null;
  assert (select body from public.message_archive where message_id = v) is not null;
  raise notice 'ok: moderator sees the automatic report and can remove a message (kept in the archive)';
end $$;
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
do $$ begin
  begin
    perform public.moderate_message((select id from public.messages limit 1), 'ban');
    raise exception 'EXPECTED FAILURE';
  exception when others then
    if sqlerrm = 'EXPECTED FAILURE' then raise; end if;
    raise notice 'ok: students cannot moderate (%)', sqlerrm;
  end;
end $$;
reset role;

\echo '--- 8. Leaderboards'
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$
declare r record;
begin
  for r in select * from public.leaderboard('streak', 'everyone') loop
    raise notice '   streak: #% % % days%', r.rank, r.display_name, r.value, case when r.is_me then ' (you)' else '' end;
  end loop;
  assert (select display_name from public.leaderboard('streak', 'everyone') where rank = 1) = 'Kemi A.';
  assert (select rank from public.my_leaderboard_rank('streak', 'everyone')) = 2;
  assert (select value from public.leaderboard('questions', 'everyone') where is_me) = 2;
  assert (select count(*) from public.leaderboard('streak', 'groups')) = 2;
  raise notice 'ok: streak and weekly-questions boards rank correctly, with scopes';
end $$;
update public.profiles set show_on_leaderboards = false where id = auth.uid();
do $$ begin
  assert not exists (select 1 from public.leaderboard('streak', 'everyone') where is_me);
  assert (select rank from public.my_leaderboard_rank('streak', 'everyone')) = 2;
  raise notice 'ok: hidden students vanish from the board but still see their own rank';
end $$;
reset role;
set role anon;
do $$ begin
  begin
    perform * from public.leaderboard('streak', 'everyone');
    raise exception 'EXPECTED FAILURE';
  exception when others then
    if sqlerrm = 'EXPECTED FAILURE' then raise; end if;
    raise notice 'ok: signed-out visitors cannot call app functions (%)', sqlerrm;
  end;
end $$;
reset role;

\echo '--- 9. Quiz battles'
insert into public.battles (id, group_id, subject_id, starts_at, question_ids) values
  ('99999999-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000001', 'chemistry', now() - interval '30 seconds',
   array['d0000000-0000-0000-0000-000000000001','d0000000-0000-0000-0000-000000000001','d0000000-0000-0000-0000-000000000001']::uuid[]);
-- question 0 ran from 0 to 20s and is now closed; question 1 runs from 25s to 45s and is open
insert into public.battle_answers (battle_id, student_id, question_index, option_id, is_correct, time_ms, points) values
  ('99999999-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 0, 'e0000000-0000-0000-0000-000000000004', true, 4000, 180);
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$
declare r jsonb;
begin
  -- Tobi is muted from chat but can still play
  r := public.submit_battle_answer('99999999-0000-0000-0000-000000000001', 1, 'e0000000-0000-0000-0000-000000000004');
  assert (r->>'locked_in')::boolean;
  assert (select points from public.battle_answers where student_id = auth.uid() and question_index = 1) > 100;
  begin
    perform public.submit_battle_answer('99999999-0000-0000-0000-000000000001', 1, 'e0000000-0000-0000-0000-000000000003');
    raise exception 'EXPECTED FAILURE';
  exception when others then
    if sqlerrm = 'EXPECTED FAILURE' then raise; end if;
    raise notice 'ok: one answer per question (%)', sqlerrm;
  end;
  begin
    perform public.submit_battle_answer('99999999-0000-0000-0000-000000000001', 0, 'e0000000-0000-0000-0000-000000000004');
    raise exception 'EXPECTED FAILURE';
  exception when others then
    if sqlerrm = 'EXPECTED FAILURE' then raise; end if;
    raise notice 'ok: closed questions cannot be answered (%)', sqlerrm;
  end;
  begin
    perform public.battle_reveal('99999999-0000-0000-0000-000000000001', 1);
    raise exception 'EXPECTED FAILURE';
  exception when others then
    if sqlerrm = 'EXPECTED FAILURE' then raise; end if;
    raise notice 'ok: the answer to an open question stays hidden (%)', sqlerrm;
  end;
  assert public.battle_reveal('99999999-0000-0000-0000-000000000001', 0) = 'e0000000-0000-0000-0000-000000000004';
  -- scores only count closed questions, so Tobi's open answer isn't shown yet
  assert (select count(*) from public.battle_scores('99999999-0000-0000-0000-000000000001')) = 1;
  assert (select display_name from public.battle_scores('99999999-0000-0000-0000-000000000001')) = 'Kemi A.';
  raise notice 'ok: battle answers lock in, reveal after closing, and scores only show closed questions';
end $$;
reset role;

\echo '--- 10. Accounts: what the app saves at sign-up, and what a second phone reads back'
-- (needs seed_generated.sql: the full school list and the sample questions)
select id as maths_q from public.questions where subject_id = 'mathematics' order by id limit 1 \gset
select id as right_opt from public.question_options where question_id = :'maths_q' and is_correct \gset
select id as wrong_opt from public.question_options where question_id = :'maths_q' and not is_correct order by label limit 1 \gset
select topic_id as maths_topic from public.questions where id = :'maths_q' \gset
do $$ begin
  assert (select count(*) from public.universities) >= 281, 'the school list is loaded';
  assert (select status from public.questions where subject_id = 'mathematics' limit 1) = 'draft', 'sample questions are drafts, not live';
  raise notice 'ok: schools and sample questions are in the database';
end $$;

set role authenticated;
set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';  -- Dayo, an adult
-- a school typed by hand, and one picked from the list
update public.profiles set target_university_id = null, target_school_name = 'Dayo College of Technology' where id = auth.uid();
update public.profiles set target_university_id = 'futa', target_school_name = null, class_level = 'Finished school' where id = auth.uid();
-- exams and subjects the way the app saves them: add the chosen ones
-- (leaving rows that are already there alone), then remove the others
insert into public.student_exams (student_id, exam_id) values (auth.uid(), 'UTME'), (auth.uid(), 'WASSCE'), (auth.uid(), 'NECO_SSCE')
on conflict (student_id, exam_id) do nothing;
update public.student_exams set exam_date = '2027-04-20' where student_id = auth.uid() and exam_id = 'UTME';
insert into public.student_subjects (student_id, exam_id, subject_id)
select auth.uid(), e, s from unnest(array['UTME', 'WASSCE', 'NECO_SSCE']) e, unnest(array['english', 'mathematics', 'physics']) s
on conflict (student_id, exam_id, subject_id) do nothing;
-- the student then drops NECO and Physics
insert into public.student_exams (student_id, exam_id) values (auth.uid(), 'UTME'), (auth.uid(), 'WASSCE')
on conflict (student_id, exam_id) do nothing;
insert into public.student_subjects (student_id, exam_id, subject_id)
select auth.uid(), e, s from unnest(array['UTME', 'WASSCE']) e, unnest(array['english', 'mathematics']) s
on conflict (student_id, exam_id, subject_id) do nothing;
delete from public.student_subjects where student_id = auth.uid() and exam_id not in ('UTME', 'WASSCE');
delete from public.student_subjects where student_id = auth.uid() and subject_id not in ('english', 'mathematics');
delete from public.student_exams where student_id = auth.uid() and exam_id not in ('UTME', 'WASSCE');
do $$ begin
  assert (select count(*) from public.student_exams where student_id = auth.uid()) = 2;
  assert (select exam_date from public.student_exams where student_id = auth.uid() and exam_id = 'UTME') = '2027-04-20', 'saving the setup again keeps an exam date';
  raise notice 'ok: exams and subjects are replaced as a set without losing an exam date';
end $$;
-- a set on a topic the server doesn't have is refused in a way the app can
-- tell apart from a missing profile; the app then saves it without the topic
do $$
declare which text;
begin
  begin
    insert into public.practice_sessions (id, student_id, kind, subject_id, topic_id, started_at)
    values ('77777777-0000-0000-0000-000000000002', auth.uid(), 'topic_set', 'mathematics', '99999999-9999-9999-9999-999999999999', now());
    raise exception 'a session on an unknown topic should have been refused';
  exception when foreign_key_violation then
    get stacked diagnostics which = constraint_name;
    assert which = 'practice_sessions_topic_id_fkey', 'the refusal names the topic: ' || which;
  end;
  insert into public.practice_sessions (id, student_id, kind, subject_id, topic_id, started_at)
  values ('77777777-0000-0000-0000-000000000002', auth.uid(), 'topic_set', 'mathematics', null, now());
  raise notice 'ok: an unknown topic is refused by name, and the set saves without it';
end $$;
-- someone signed in whose profile is missing: the refusal names the student,
-- which is how the app knows to send the profile again
set request.jwt.claim.sub = '99999999-0000-0000-0000-000000000009';
do $$
declare which text;
begin
  insert into public.practice_sessions (id, student_id, kind, subject_id, started_at)
  values ('77777777-0000-0000-0000-000000000003', auth.uid(), 'topic_set', 'mathematics', now());
  raise exception 'a session with no profile should have been refused';
exception when foreign_key_violation then
  get stacked diagnostics which = constraint_name;
  assert which = 'practice_sessions_student_id_fkey', 'the refusal names the student: ' || which;
  raise notice 'ok: practice with no profile is refused by name (%)', which;
end $$;
set request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';
-- practice on a sample (draft) question, saved the way the app sends it
insert into public.practice_sessions (id, student_id, kind, subject_id, topic_id, started_at, finished_at, correct_count, question_count)
values ('77777777-0000-0000-0000-000000000001', auth.uid(), 'topic_set', 'mathematics', :'maths_topic', now() - interval '5 minutes', now(), 1, 2);
insert into public.answers (id, session_id, student_id, question_id, option_id, time_ms, answered_at) values
  ('77777777-0000-0000-0000-0000000000a1', '77777777-0000-0000-0000-000000000001', auth.uid(), :'maths_q', :'wrong_opt', 9000, now() - interval '4 minutes'),
  ('77777777-0000-0000-0000-0000000000a2', '77777777-0000-0000-0000-000000000001', auth.uid(), :'maths_q', :'right_opt', 7000, now() - interval '3 minutes');
-- the app sends a session again when it is finished (or after a bad connection)
insert into public.practice_sessions (id, student_id, kind, subject_id, topic_id, started_at, finished_at, correct_count, question_count)
values ('77777777-0000-0000-0000-000000000001', auth.uid(), 'topic_set', 'mathematics', :'maths_topic', now() - interval '5 minutes', now(), 1, 2)
on conflict (id) do update set finished_at = excluded.finished_at, correct_count = excluded.correct_count, question_count = excluded.question_count;
-- sending the same answer again (a retry after a bad connection) changes nothing
insert into public.answers (id, session_id, student_id, question_id, option_id, time_ms, answered_at) values
  ('77777777-0000-0000-0000-0000000000a2', '77777777-0000-0000-0000-000000000001', auth.uid(), :'maths_q', :'right_opt', 7000, now() - interval '3 minutes')
on conflict (id) do nothing;
do $$ begin
  assert (select target_university_id from public.profiles where id = auth.uid()) = 'futa';
  assert (select count(*) from public.student_subjects where student_id = auth.uid()) = 4;
  assert (select count(*) from public.answers where session_id = '77777777-0000-0000-0000-000000000001') = 2;
  assert (select is_correct from public.answers where id = '77777777-0000-0000-0000-0000000000a1') = false;
  assert (select is_correct from public.answers where id = '77777777-0000-0000-0000-0000000000a2') = true;
  assert (select step from public.review_queue where student_id = auth.uid()) = 1, 'missed then right: the question moved on one step';
  assert (select count(*) from public.practice_sessions where id = '77777777-0000-0000-0000-000000000001') = 1;
  raise notice 'ok: profile, exams, subjects, a session and its answers are saved and can be read back by their owner';
end $$;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';  -- another student
do $$ begin
  assert (select count(*) from public.answers where session_id = '77777777-0000-0000-0000-000000000001') = 0;
  assert (select count(*) from public.practice_sessions where id = '77777777-0000-0000-0000-000000000001') = 0;
  assert (select count(*) from public.student_exams where student_id = '33333333-3333-3333-3333-333333333333') = 0;
  raise notice 'ok: another student cannot read any of it';
end $$;
reset role;

\echo '=== ALL CHECKS PASSED ==='
