# Server setup (free)

The whole backend runs on Supabase's free plan: the database, sign-in, file
storage for offline subject packs, and live updates for group chat and quiz
battles. It takes about 20 minutes to set up.

## What's in this folder

| File | What it does |
| --- | --- |
| `migrations/0001_initial_schema.sql` | Creates every table, the security rules, streaks, review queue, message filter, quiz battles and leaderboards |
| `seed.sql` | Starter data: exams, subjects, sample UTME, WAEC and NECO Chemistry syllabuses (the same topics arranged three ways), and sample groups |
| `seed_generated.sql` | The full school list (281 universities and polytechnics) and the app's sample subjects: topics, syllabuses, notes and 36 questions. It is made from the app's own files by `tools/make-seed.ts`; don't edit it by hand |
| `tests/` | Checks that were run on a local PostgreSQL before handing this over. You don't need them to set up Supabase |

The sample questions are stored as **drafts**, not live, because nothing goes live without a second teacher's review. They are in the database so that a student's answers to the sample content can be saved to their account while the real question bank is being written.

## Set it up

1. **Create a free account** at [supabase.com](https://supabase.com).
2. **Create a project.** Call it `learnova`. Choose a strong database password and save it somewhere safe. For the region, pick one in Europe (London, Ireland or Frankfurt). Stay on the Free plan.
3. **Create the database.** Open the **SQL Editor** and run these three files, one after the other, in this order. For each one: start a new query, paste the whole file, and press **Run**.
   1. `migrations/0001_initial_schema.sql`
   2. `seed.sql`
   3. `seed_generated.sql`

   In the **Table Editor** you should now see tables such as `profiles`, `questions` and `universities` (281 rows).
4. **Turn on sign-in with an email code.** In **Authentication**:
   - Under **Sign In / Providers**, make sure **Email** is on, and set **Email OTP Length** to 6.
   - **Connect an email sender** under **Emails → SMTP settings**. A new free project can't change the wording of its emails until this is done, and the built-in sender only delivers to your own Supabase email, about 2 an hour. For testing, a Gmail account works: turn on 2-Step Verification, create an app password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), then enter:

     | Box | Value |
     | --- | --- |
     | Sender email | the Gmail address |
     | Sender name | `Learnova` |
     | Host | `smtp.gmail.com` |
     | Port number | `587` |
     | Username | the Gmail address |
     | Password | the 16-letter app password, with no spaces |

     Supabase warns that Gmail is meant for personal email; that is fine for testing. Codes can then go to any address, about 30 an hour. Before real students use the app, switch to an email service made for this (for example Brevo or Resend) so codes don't land in spam.
   - Under **Emails** (templates), open **Magic Link** and then **Confirm sign up**, and in both put the code in the message, for example:

     ```html
     <h2>Your Learnova code</h2>
     <p>Enter this code in the app: <strong>{{ .Token }}</strong></p>
     <p>It works for one hour. If you didn't ask for it, ignore this email.</p>
     ```

     Without `{{ .Token }}` the email carries a link instead of a code, and the app has nothing to type in.
5. **Make yourself admin.** Create your account in the app (or under **Authentication → Users → Add user**), copy your user ID, and run this in the SQL Editor:

   ```sql
   insert into public.staff (user_id, role) values ('YOUR-USER-ID', 'admin');
   ```

   Add your moderators the same way with `'moderator'`, and your cousin and question writers with `'writer'`, `'reviewer'` or `'editor'`.
6. **Give the app its keys.** In the main folder, copy `.env.example` to a new file called `.env`. It needs exactly two lines:

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...
   ```

   The URL is the **Project URL** and ends at `.supabase.co` (nothing like `/rest/v1/` after it). The key is the **publishable key** from **Project Settings → API Keys** (older projects call it the **anon** key). Then start the app with `npx expo start -c`. The second line it prints should be `env: export EXPO_PUBLIC_SUPABASE_URL EXPO_PUBLIC_SUPABASE_KEY`; if either name is missing, the file has a mistake. `.env` is never uploaded to GitHub.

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
