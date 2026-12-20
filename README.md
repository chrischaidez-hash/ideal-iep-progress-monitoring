# IDEAL Academy Academic and Behavior IEP Tracking

Digital IEP progress monitoring for K12 Special Education Services / IDEAL Academy. Academic goals and behavior data live in one site.

The Academic Goals & Skills Hub lists Wave 1 skills `PM-01` through `PM-15` by subject and grade. Teachers can preview a skill, assign Baseline or Progress Monitoring with 5–20 questions, or start practice. Assignments draw a balanced set of multiple choice, true/false, fill-in, and open-ended items from each skill’s 60-question pool.

Immediate Feedback / Learning Mode checks each answer and, when a question is missed, shows a Review / Remember / Solve card plus a built-in narrated walkthrough. End-of-Probe Review Mode keeps formal baseline and progress probes intact, then remediates missed items after submit.

Behavior goals support frequency, duration, interval, and opportunity measures, ABC logging, baseline collection, and progress graphs. Student profiles and printable IEP reports can show academic goals, behavior data, or both.

## Privacy

Store only initials, nicknames, or student codes. Do not enter legal names, dates of birth, or school identification numbers.

## Local development

```bash
npm install
npm run dev
```

Local data is stored in `.pglite/`. The published app uses its own Postgres database.

## Seed data

`data/wave1-packs.json` is generated from the Wave 1 pack sources:

```bash
npm run convert-packs
npm run verify-seed
```

© 2026 K12 Special Education Services
