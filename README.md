# Money Radar

**Money Radar** helps students and young adults discover financial opportunities that are easy to miss: scholarships, grants, work-study, employer education benefits, tax benefits and loans. It explains how each one fits the answers you choose to share, lets you compare up to three side by side, and turns your choice into a planning checklist.

CS 4352 Human-Computer Interaction, Team 8 (Team Wall Street). This is a client-side prototype built for DP6.

- **Live Demo:** <https://money-radar-ruby.vercel.app/>
- **Repository:** <https://github.com/ThienAnMai/MoneyRadar>

---

## Target users

College students, recent graduates and other young adults who are:
- Paying for school or training
- Working while studying
- Learning to manage everyday finances and filing taxes for the first few times
- Unsure which financial aid programs, grants, tax credits or benefits they might qualify for

### Point of View (POV)
Young adults need a clearer way to discover and evaluate financial opportunities because information:
1. **Is scattered** across disparate provider, university, state and federal sites.
2. **Often uses unfamiliar terms** and complex bureaucratic jargon.
3. **Rarely explains** how eligibility criteria apply specifically to their individual situation.

## The three main tasks

1. **Discover hidden financial opportunities** and review their details (Explore → opportunity details).
2. **Provide personal information and receive relevant recommendations** (My Radar → optional profile questions → explained matches).
3. **Compare opportunities and choose which one to track** (Compare & Plan → side-by-side table → "Track this opportunity" → Tracking checklist).

---

## UI Changes from Previous Version (DP5 to DP6)

Based on peer feedback, heuristic evaluations (Nielsen heuristics H1, H3, H4, H5), and verification against official sources, the following major UI revisions were implemented between DP5 and DP6:

### 1. Functionality & Usability: One Aligned Table Instead of Separate Cards (Compare & Plan)
- **Problem in DP5:** The comparison screen displayed opportunities as isolated, stacked cards. Users could not easily compare criteria, amounts, or deadlines across items without constantly scrolling up and down.
- **Revision in DP6:**
  - **Single side-by-side table:** Up to 3 opportunities are rendered in an aligned table with a sticky left criteria column and responsive horizontal scrolling on small screens.
  - **Aligned criteria rows:** Type & category, Amount or benefit, Deadline & availability, Fees and terms, Fit with your profile answers, and Repayment read straight across.
  - **"Highlight rows that differ" toggle:** An interactive checkbox dynamically highlights rows where values differ between the selected opportunities to accelerate decision-making.
  - **Explicit repayment & aid-type distinction:** Distinguishes different kinds of aid (Grant, Loan, Tax Credit/Deduction, Work-Study). Loans are explicitly labeled as *"Loan amount (must be repaid)"*, and a prominent warning banner clarifies that loans must be repaid while grants do not, so dollar amounts are not directly comparable.
  - **In-place management:** Each column offers intuitive "Replace with...", "Remove", and "Track this opportunity" controls, all backed by Undo support.

### 2. Trustworthy Information: Source-Backed Guidance (Opportunity Details)
- **Problem in DP5:** Cards displayed unverified figures marked with placeholder *"DEMO VALUE"* and *"DEMO DEADLINE"* tags, and lacked official source references.
- **Revision in DP6:**
  - **Removal of all DEMO labels:** All placeholder labels were removed and replaced with verified figures from official sources (e.g., TEXAS Grant FY 2026–27 exact caps: $5,399/semester, $16,197/academic year).
  - **Expanded, verified eligibility:** Full, transparent eligibility requirements compiled from official guidelines.
  - **Itemized "How this fits your profile":** Transparently breaks down each requirement against the user's questionnaire answers (e.g., *"Matches your answer: Under $30,000 a year"*), while explicitly flagging criteria that require provider verification (*"CONFIRM WITH THE PROVIDER"*).
  - **Fees, terms & verified application steps:** Discloses whether application fees exist (e.g., *"No application fee"* or ESA's *"$5 processing fee"*), provides verified step-by-step application instructions, and links directly to official provider guidelines with the exact date last checked.

### 3. User Control, Error Recovery & Terminology: Non-Disruptive Saving (Explore Screen)
- **Problem in DP5:** Selecting "Save" on an opportunity card unexpectedly redirected users away from the Explore catalog to Compare & Plan, adding items to a confusingly named "queue" (violating user control H3 and visibility of system status H1).
- **Revision in DP6:**
  - **In-place saving:** Selecting "Save" now keeps users directly on the Explore screen, preserving their search query, category filter, sort order, and scroll position.
  - **Immediate feedback with Undo:** An immediate toast notification confirms the save (e.g., *"Saved Federal Pell Grant"*), offering quick-action **Undo** and **View saved** buttons for effortless error recovery (H3, H5).
  - **Consistent terminology:** Replaced ambiguous terms like "queue" and "active pursuits" with standard, user-friendly concepts ("Saved", "Compare & Plan", "Tracking").

### 4. Additional System Revisions
- **Honest rule-based matching:** Profile matching uses deterministic rule evaluation across 4 honest levels (*Profile match*, *Possible match*, *More information needed*, *Does not match known criteria*) rather than guessing or black-box predictions.
- **Actionable tracking checklists:** Transformed tracking from generic placeholders into opportunity-specific checklists distinguishing provider-required steps from personal planning steps, complete with sequential warning prompts when steps are checked out of order.
- **Per-profile client-side persistence:** Separate profiles with distinct saved items, comparison sets, and checklist progress stored reliably in browser `localStorage`.

---

## Features

- **Explore:**
  - 11 opportunities, each checked against official provider or government sources (see [SOURCES.md](SOURCES.md)).
  - Search, plus four categories: Education, Work & training, Tax benefits, Loans.
  - Sort by best match, deadline, award amount (grants and scholarships only) or name.
  - Filters: "Saved only" and "Hide Does not match known criteria".
- **Opportunity details:**
  - Amount labeled by type (award, loan, tax credit and so on), deadline status, eligibility requirements.
  - "How this fits your profile", fees and terms, how to apply.
  - Official links and the date the information was checked. Anything that could not be confirmed is labeled.
- **My Radar:**
  - Optional profile questions; nothing is pre-filled or guessed.
  - Rule-based matching with four honest levels: Profile match, Possible match, More information needed, Does not match known criteria.
  - Every result explains why it appears and what still needs confirming.
- **Compare & Plan:**
  - Side-by-side table for up to 3 opportunities, with aligned criteria rows, a sticky label column, and phone-friendly horizontal scrolling.
  - Add, Replace or Remove items in place, with Undo.
  - Notes when the items are different kinds of money.
- **Tracking:**
  - An opportunity-specific planning checklist. Steps are labeled "From the provider" or "Planning step".
  - Progress bar and next step.
  - Gentle warnings for steps done out of order.
  - Stop tracking with Undo.
  - Honest completion wording.
- **Throughout:**
  - Save and Undo; persistent per-profile state.
  - Hash-based URLs, so Back, Forward, refresh and direct links work.
  - Profile menu, page-specific Help with a glossary, and a compact first-run guide.
  - Keyboard-accessible dialogs.

---

## Technology stack

- **UI:** React 19 (JavaScript, JSX)
- **Build and dev server:** Vite 8
- **Styling:** Tailwind CSS 4 (via `@tailwindcss/vite`)
- **Tests:** Vitest 5 (unit tests for matching, formatting, filtering and sorting, comparison, checklists, state and storage)
- **Linting:** Oxlint
- **Data and storage:** a static data file plus browser `localStorage`. There is no backend, database or API.
- **Hosting:** Vercel (live demo at <https://money-radar-ruby.vercel.app/>). Hash-based routing means no server rewrite rules are required.

Full dependency list with versions: [SOURCES.md](SOURCES.md).

---

## Requirements

- **Node.js 22.12 or newer** (Node 22 LTS recommended). The app itself runs on Node 20.19+, but the test runner (Vitest 5) requires 22.12+. Tested with Node 22.19.0.
- **npm 10** or newer (tested with npm 10.9.3; included with Node.js).
- **A modern browser:** current Chrome, Edge, Firefox or Safari. It was tested in Chrome on desktop, and with Chrome DevTools emulating phones and tablets.
- **Browser settings:** JavaScript must be enabled (it is a React SPA). `localStorage` must be allowed for profiles/saved items/checklists to persist across refreshes; if storage is blocked (e.g. some private modes), the app still runs but warns that changes will be lost on refresh. No screen-size minimum is enforced — the compare table scrolls horizontally on phones.
- Internet access is needed only to install packages and to open the official provider links.

## Install and run (from the repository root)

The application lives in the `MoneyRadar/` folder:

```bash
cd MoneyRadar
npm install          # installs exact versions from package-lock.json
npm run dev          # development server, usually http://localhost:5173
```

Production build and local preview:

```bash
cd MoneyRadar
npm run build        # outputs MoneyRadar/dist/
npm run preview      # serves the production build, usually http://localhost:4173
```

Quality checks:

```bash
cd MoneyRadar
npm run lint         # Oxlint
npm test             # Vitest (112 tests)
```

The app uses hash URLs (for example `#/compare`), so it works on any static host without server rewrite rules.

---

## How to use Money Radar

**No credentials are required.** There are no real accounts, passwords or emails. Open the live demo at <https://money-radar-ruby.vercel.app/>, or run locally using the instructions above.

1. Open the app and choose **Create a demo profile**, or **Browse as a guest**.
2. Enter a profile name (a nickname is enough). The profile questions are optional and can be skipped; select **Create profile**.
3. **Explore:** search or pick a category, sort the results, and open **View details** on any opportunity. Use **Save** or **Compare** on a card; you stay on the page and can **Undo**.
4. **My Radar:** select **Answer questions** (or **Edit answers**), answer what you like, and select **Save answers**. Recommendations show their match level, why they appear, and what to confirm.
5. **Compare & Plan:** compare up to 3 opportunities side by side in a single aligned table. Use the sticky left criteria column and scroll horizontally on phones to see all columns. Use **Add an opportunity**, **Replace with…** or **Remove**. When you have chosen, select **Track this opportunity**.
6. **Tracking:** check off steps as you finish them, open the official page, or **Stop tracking** (with Undo).
7. Use **Help** (top right) for page-specific instructions and a glossary. Use the profile menu to edit answers, switch profiles or sign out.

### Local data and persistence

- Profiles, answers, saved items, comparison selections and checklist progress are stored **only in this browser's `localStorage`**. Each profile is kept separately.
- Data survives refreshes and browser restarts on the same device and browser. It does **not** sync to other devices or browsers.
- Anyone using the same browser can open these profiles, so don't enter sensitive information.
- Guest data is cleared when you exit guest mode.
- If the browser blocks storage (for example some private modes), the app still works but shows a warning that changes will be lost on refresh.
- To reset everything, clear this site's data in your browser settings.

---

## Demo walkthrough (about 5 minutes)

1. **Create a demo profile** named "Jordan Sample". Open **Personalize now** and answer: Texas; undergraduate; full-time; high school diploma; household income under $30,000; goal "Help paying tuition". Create the profile.
2. **My Radar** lists recommendations with explanations. Open the **TEXAS Grant**: see the verified 2026–27 amount, requirements, fit, and official links.
3. **Explore:** sort by **Deadline**, then select **Compare** on the Federal Pell Grant, TEXAS Grant and the Mantzel zero-interest loan.
4. **Compare & Plan:** review the table. Note the "different kinds of money" warning and the Repayment row. Choose **Track this opportunity** on the Pell Grant.
5. **Tracking:** check two steps. Refresh the page; progress remains.
6. **Edit answers** → change location to "Outside the U.S." → the TEXAS Grant now shows "Does not match known criteria" with the specific conflict.

A detailed 8-minute script is in [docs/DP6-demo-script.md](docs/DP6-demo-script.md).

---

## Known limitations

- **Demo profiles are not secure accounts.** This is a client-only prototype with no server-side authentication; this is intentional and disclosed in the app.
- **Matching is preliminary.** It uses only the answers you give and never confirms eligibility. Some requirements (employer, field of study, school) can only be confirmed by the provider.
- **Financial information** was checked against official sources on Dec 4, 2026, and can change. A few facts could not be confirmed and are labeled in the app (see [SOURCES.md](SOURCES.md)).
- **Work situation:** the profile asks for one primary work situation; multiple simultaneous jobs are not modeled.
- **Application effort:** estimated effort or time is not shown, because no provider publishes it.
- **Accessibility:** checked with Lighthouse (100 on audited pages), keyboard walkthroughs and contrast checks. It has not been tested with a screen reader or on physical mobile devices.
- **Deployment:** live at <https://money-radar-ruby.vercel.app/> (no email or password required). The app is hosted on Vercel.

## Project documentation

- [SOURCES.md](SOURCES.md): software dependencies and financial information sources
- [docs/DP6-feedback-log.md](docs/DP6-feedback-log.md): peer-feedback requirements, fixes and evidence
- [docs/DP6-release-report.md](docs/DP6-release-report.md): final test results and release readiness
- [docs/DP6-presentation-content.md](docs/DP6-presentation-content.md) and [docs/DP6-demo-script.md](docs/DP6-demo-script.md): presentation materials
- [docs/DP6-final-checklist.md](docs/DP6-final-checklist.md): submission checklist
