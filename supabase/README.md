# Server setup (free)

The whole backend runs on Supabase's free plan: the database, sign-in, file
storage for offline subject packs, and live updates for group chat and quiz
battles. It takes about 20 minutes to set up.

## What's in this folder

| File | What it does |
| --- | --- |
| `migrations/0001_initial_schema.sql` | Creates every table, the security rules, streaks, review queue, message filter, quiz battles and leaderboards |
| `seed.sql` | Starter data: exams, subjects, 5 universities, sample UTME, WAEC and NECO Chemistry syllabuses (the same topics arranged three ways), one sample question and sample groups |
| `tests/` | Checks that were run on a local PostgreSQL before handing this over. You don't need them to set up Supabase |

## Set it up

1. **Create a free account** at [supabase.com](https://supabase.com).
2. **Create a project.** Call it `learnova`. Choose a strong database password and save it somewhere safe. For the region, pick the one closest to Nigeria in the list (usually a European one such as London).
3. **Create the database.** Open the **SQL Editor**, start a new query, paste everything from `migrations/0001_initial_schema.sql` and run it. Then do the same with `seed.sql`. In the **Table Editor** you should now see tables such as `profiles`, `questions` and `groups`.
4. **Turn on sign-in.** In **Authentication**, enable:
   - **Email** sign-in with one-time codes (free).
   - **Anonymous** sign-ins, so a new student can try 5 questions before making an account.
   - Optionally **Google** sign-in.

   Phone sign-in comes later, because each SMS code costs money. Supabase's built-in email sender is only for testing; before the beta, connect a free email service in the Authentication email settings.
5. **Make yourself admin.** Create your account (in the app, or under **Authentication → Users → Add user**), copy your user ID, and run this in the SQL Editor:

   ```sql
   insert into public.staff (user_id, role) values ('YOUR-USER-ID', 'admin');
   ```

   Add your moderators the same way with `'moderator'`, and your cousin and question writers with `'writer'`, `'reviewer'` or `'editor'`.
6. **Get the keys for the app** from the project's **API settings**: the **Project URL** and the **publishable key** (older projects call it the **anon** key). Copy `.env.example` in the main folder to a new file called `.env` and paste them in. `.env` is never uploaded to GitHub.

   **Never** put the secret key (older projects call it `service_role`) in the app, in GitHub or in a chat message. It bypasses every security rule.

## Free plan limits

- 500 MB database and 50,000 monthly active users: plenty for the beta.
- A free project **pauses after a week with no activity**. Open the dashboard or use the app at least once a week while building.
- Move to Pro ($25 a month) when real students depend on it.

## How the app uses the database

- **Sign-up:** after sign-in, the app creates the student's row in `profiles` (its `id` is their user ID), plus their exams and subjects in `student_exams` and `student_subjects`.
- **Practice:** the phone creates a `practice_sessions` row, then one `answers` row per question. Both IDs are made on the phone, so practice works offline and syncs later. The server decides whether each answer is right; it ignores what the phone says. It also updates the review queue (1, 3, then 7 days), daily totals and the streak. Re-sending an answer that's already saved returns a "duplicate" error, which the app should treat as saved.
- **Correct answers** can't be read straight from `question_options`. They ship inside the offline subject packs. When reading options, ask for `id, question_id, label, text_md`, not `*`.
- **Streaks:** a day counts when a set, review or mock is finished. One rest day per week (Monday to Sunday) is allowed. `live_streak(user_id)` gives today's streak.
- **Groups:** call `join_group(group_id)`. It returns `active`, or `pending_parent` for under-18s until a parent approves. `suggested_groups()` lists matches with the reason ("Same course and subjects").
- **Group chat:** always send with `send_message(group_id, text)`, never by inserting into `messages`. It returns `visible`, or `blocked` with a reason. Three blocked messages in 24 hours mutes the sender for a day and alerts the moderators.
- **Filter rules** live in the `filter_rules` table. Admins can add a pattern whenever students find a way around the filter.
- **Moderators:** open reports are in `reports`. Act with `moderate_message(message_id, 'warn' | 'remove_message' | 'mute' | 'ban', note)`. Removed and blocked messages are kept in `message_archive`, which only moderators can see.
- **Quiz battles:** `submit_battle_answer`, `battle_reveal` (only after a question closes) and `battle_scores`.
- **Leaderboards:** `leaderboard('streak' or 'questions', 'everyone' or 'course' or 'groups')` and `my_leaderboard_rank(...)`. Answers faster than 3 seconds don't count, and students who hide themselves still see their own rank.
- **Question text** is Markdown, with `~4~` for subscript (KMnO~4~).

## Still to build on the server

- The link a parent taps to approve their child (marks `parent_consents` as approved).
- The Paystack webhook that records payments in `subscriptions`.
- The job that builds each subject's offline pack.
- A weekly clean-up that deletes archived messages older than 90 days.
- The job that works out predicted scores.
