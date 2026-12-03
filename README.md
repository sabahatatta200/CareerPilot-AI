# CareerPilot AI

CareerPilot AI is a full-stack portfolio project: a career-preparation workspace that helps a learner pick a target
role, check skill gaps, score a resume, practise interview answers and track job applications. All companies, plans
and payments in the app are made up.

> This needs Node.js, so it can't run on GitHub Pages. Clone it and run it locally (see below).

## Features
- Career Match: scores 8 career paths from your interests, strengths and current skills
- Role Gap analyzer, Resume scoring and Interview answer feedback (rule-based, runs on the server)
- Career Guide agent: a rule-based assistant that suggests next steps from your readiness and application data
  (no external AI service is called)
- Job application tracker (Saved, Applied, Interview, Offer) stored per user on the server
- Readiness score and a sample readiness certificate
- Sample plans with a demo checkout: a fixed "demo card ending 4242" summary and a "Confirm demo order" button.
  There are no payment fields and nothing is charged.
- Fictional example employers for company-research practice

## Tech stack
- Node.js 18+ and Express 4 (REST API)
- Plain HTML, CSS and vanilla JavaScript front end (served by Express from `public/`)
- JSON files for storage (`data/users.json`, `data/payments.json`)
- Password hashing with Node's built-in `crypto.scrypt`; in-memory session tokens

## Demo login
- Email: `demo@careerpilot.test`
- Password: `Demo1234!`

You can also create a local demo account. Do not use a real password: accounts are stored in plain JSON files on the
machine running the server.

## Run locally
```bash
npm install
npm start
```
Then open http://localhost:3000 (set `PORT` to use another port). On Windows you can double-click `START-WINDOWS.bat`.

## API overview
`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/me`, `GET /api/roles`, `POST /api/assessment`,
`POST /api/skills-gap`, `POST /api/resume/analyze`, `POST /api/interview/evaluate`, `POST /api/agent/guide`,
`GET|POST /api/applications`, `PATCH|DELETE /api/applications/:id`, `GET /api/readiness`, `POST /api/progress`,
`GET /api/plans`, `POST /api/payments/checkout` (demo only), `GET /api/payments`

## Built by
Built by Sabahat Atta as a portfolio project. Portfolio: https://sabahatatta200.github.io/Portfolio/
