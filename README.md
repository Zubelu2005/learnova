# Learnova

A practice app for Nigerian students preparing for the UTME (JAMB), WAEC, NECO
and Post-UTME. Built with React Native and Expo, so one codebase runs on
Android, iPhone and in a web browser for students using a family computer.
The server is Supabase, on its free plan.

## What works now

- **Welcome and setup:** a new student gives a first name, then picks their exams and year, their subjects, a first-choice school (searchable list of 281 universities and polytechnics, or type your own) and course, and their class and age group. Every answer except the age group can be changed later from Profile.
- **Today:** the day's plan (up to three short tasks), streak, exam countdowns and today's tasks.
- **Practice:** pick an answer, check it, and the right answer and the explanation appear straight away. Each set ends with a summary.
- **Review:** missed questions come back after 1 day, then 3 days, then 7 days.
- **Subjects, one syllabus per exam:** JAMB, WAEC and NECO each arrange a subject in their own sections and order, so the student switches between UTME, WAEC and NECO and sees that body's list. Topics are shared: one practised for UTME is already ticked under WAEC. There is also a topic search.
- **Topic lessons:** every topic has a Learn part (a video lesson, study notes that can be saved as a PDF, and quick rules) and a Practise part (the question set, missed questions, and what each exam body expects for the topic).
- **CBT mock:** a timed UTME mock with four subjects, plus single WAEC and NECO papers. It has subject tabs, a question palette, flags, a calculator and keyboard shortcuts on a computer. It submits itself when the time runs out. Results show a score out of 400, each subject, the weakest topic, and a review of every missed question.
- **Progress:** streak, study time, questions done, accuracy and the topics to fix next.
- **Offline first:** everything is saved on the phone and works with no data. Once Supabase is connected and the student signs in, sessions and answers are sent to the server.

Everything a student studies here is **sample content written for testing**, and a subject teacher must check or replace it before real students use it:

- 36 questions across English, Maths, Physics and Chemistry, in `src/content/sample-pack.ts`.
- A UTME, a WAEC and a NECO syllabus for each of those subjects, in the same file. The section names and objectives are examples; copy the real ones from each body's official syllabus.
- Study notes for all 19 sample topics, in `src/content/sample-notes.ts`.
- One video lesson: Oxidation numbers plays a YouTube video (the link is in `src/content/sample-pack.ts`). There is also a 57-second silent animated lesson on the same topic in `assets/lessons/`, made from code with the files in `tools/lesson-video/`; it is not shown in the app at the moment.

**Lessons, and what they cost in data.** Notes are text inside the app, so they work offline, and the app turns them into a PDF on the phone. A ready-made PDF can be linked as well (`pdfUrl`). A video lesson is a YouTube link, which plays inside the app with YouTube's own player, needs data every time and can't be saved for offline. It can also be a video file: one bundled with the app, or a direct link to an MP4. Nothing here hosts video files, because Supabase's free plan is too small for them, so YouTube is the free way to add lessons. Use videos from your own channel where you can: someone else's video can be deleted, or blocked from playing inside apps, at any time.

The school list is in `src/content/schools.ts`. It was taken from Wikipedia's lists on 2 October 2026 and must be checked against JAMB's own list before launch.

**Not built yet:** sign-in with an email code (setup answers stay on the phone until then), downloading subject packs from the server, groups, quiz battles, leaderboards (the server side for these is ready), payments and the parent approval link.

## Run it on your Android phone

You need a computer (any laptop) on the same Wi-Fi as your phone.

1. Install **Node.js** (the LTS version) from nodejs.org.
2. Download this repository, open a terminal in its folder and run:
   ```
   npm install
   npx expo start
   ```
3. Install **Expo Go** from the Play Store, open it and scan the QR code shown in the terminal.

To try the web version on the same computer, press `w` in that terminal.

## Connect the server

Follow `supabase/README.md` to set up the free Supabase project. Then copy
`.env.example` to `.env` and fill in the Project URL and publishable key.
Restart `npx expo start` after changing `.env`.

Without `.env` the app works fully offline and keeps everything on the phone.

## Where things are

| Folder | What's in it |
| --- | --- |
| `src/app/` | The screens. Each file is a route, e.g. `practice.tsx`, `exam/[attemptId].tsx` |
| `src/app/(tabs)/` | The five tabs and the floating nav bar |
| `src/components/` | Buttons, cards, icons, and question text with subscripts and superscripts (KMnO₄, cm³) |
| `src/content/` | Subjects, topics and questions (the offline pack format), exam dates |
| `src/data/` | Saved progress, streaks, the review queue, the daily plan, mock marking, sync |
| `src/theme/tokens.ts` | Colours and fonts from the design |
| `supabase/` | The database: tables, security rules and starter data |

## Checks

```
npm run typecheck
npm run lint
```
