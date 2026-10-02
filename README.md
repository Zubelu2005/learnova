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
- **Subjects:** syllabus sections and topics with mastery for each, topic search, quick rules and the syllabus objectives.
- **CBT mock:** a timed UTME mock with four subjects, plus single WAEC and NECO papers. It has subject tabs, a question palette, flags, a calculator and keyboard shortcuts on a computer. It submits itself when the time runs out. Results show a score out of 400, each subject, the weakest topic, and a review of every missed question.
- **Progress:** streak, study time, questions done, accuracy and the topics to fix next.
- **Offline first:** everything is saved on the phone and works with no data. Once Supabase is connected and the student signs in, sessions and answers are sent to the server.

The questions included are **samples written for testing** (36 across English, Maths, Physics and Chemistry). They're in `src/content/sample-pack.ts`. Your reviewed question bank replaces them.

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
