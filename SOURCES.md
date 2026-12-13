# Sources

## GitHub repository

[MoneyRadar](https://github.com/ThienAnMai/MoneyRadar)

Live demo (Vercel): <https://money-radar-ruby.vercel.app/>

## External software dependencies

Money Radar is a client-side React application. Icons are inline SVG components in the repository, and the logo is a repository image. No CDN, font service or external API is used at runtime.

### Runtime dependencies (shipped to the browser)

| Dependency | Version | Official site / download | Role in Money Radar |
| --- | --- | --- | --- |
| React | 19.3.1 | [react.dev](https://react.dev/) · [npm](https://www.npmjs.com/package/react) | Component model, state and hooks for every screen |
| React DOM | 19.3.1 | [react.dev](https://react.dev/reference/react-dom) · [npm](https://www.npmjs.com/package/react-dom) | Renders the app into the page's root element |

### Development dependencies (build, styling, quality; not shipped as code)

| Dependency | Version | Official site / download | Role in Money Radar |
| --- | --- | --- | --- |
| Vite | 8.3.5 | [vite.dev](https://vite.dev/) · [npm](https://www.npmjs.com/package/vite) | Development server, production build and `npm run preview` |
| @vitejs/plugin-react | 6.1.2 | [GitHub](https://github.com/vitejs/vite-plugin-react) · [npm](https://www.npmjs.com/package/@vitejs/plugin-react) | JSX compilation and fast refresh in Vite |
| Tailwind CSS | 4.3.5 | [tailwindcss.com](https://tailwindcss.com/) · [npm](https://www.npmjs.com/package/tailwindcss) | Utility classes for all styling (compiled into static CSS at build time) |
| @tailwindcss/vite | 4.3.5 | [tailwindcss.com](https://tailwindcss.com/docs/installation/using-vite) · [npm](https://www.npmjs.com/package/@tailwindcss/vite) | Runs Tailwind inside the Vite build |
| Vitest | 5.1.2 | [vitest.dev](https://vitest.dev/) · [npm](https://www.npmjs.com/package/vitest) | Unit tests (`npm test`) for matching, formatting, filters, comparison, checklists, state and storage |
| Oxlint | 1.90.0 | [oxc.rs](https://oxc.rs/docs/guide/usage/linter.html) · [npm](https://www.npmjs.com/package/oxlint) | Linting (`npm run lint`) |
| @types/react | 19.3.0 | [npm](https://www.npmjs.com/package/@types/react) | Editor type information for React (not used at runtime) |
| @types/react-dom | 19.3.0 | [npm](https://www.npmjs.com/package/@types/react-dom) | Editor type information for React DOM (not used at runtime) |

Transitive packages are pinned by the lockfile. Install [Node.js](https://nodejs.org/en/download/) 22.12 or newer (npm is included), then run `npm install` inside `MoneyRadar/`.


### Hosting / deployment service

| Service | Official site | Role |
| --- | --- | --- |
| Vercel | [vercel.com](https://vercel.com/) | Hosts the live demo at <https://money-radar-ruby.vercel.app/> |

Vercel is an external hosting service, not a runtime code dependency: the app is a static build (`npm run build` in `MoneyRadar/`) served as hash-routed pages, so no server rewrite rules are needed. There is no `vercel.json` in this repository, so project/build settings live in the Vercel dashboard / GitHub integration rather than in code. No analytics, font service, CDN at runtime, or API keys are used.

---

## Financial information sources

These are content references, not software. Every opportunity in `MoneyRadar/src/data/opportunities.js` was checked against the sources below. The initial check was on Dec 4, 2026 (Stage B); outstanding items were re-checked on Dec 4, 2026 (Stage E). Facts a source did not state are shown in the app as "Varies" or "Not stated", or flagged in a "Note" on the details screen. Nothing is guessed. All 20 links below opened successfully in Chrome on Dec 4, 2026; some sites refuse automated tools.

| Opportunity | Official source(s) | What was confirmed | Still uncertain |
| --- | --- | --- | --- |
| Federal Pell Grant | [StudentAid.gov: Pell Grants](https://studentaid.gov/understand-aid/types/grants/pell); [FSA: 2026–27 max/min awards](https://fsapartners.ed.gov/knowledge-center/library/dear-colleague-letters/2026-01-30/2026-27-federal-pell-grant-maximum-and-minimum-award-amounts) | $7,395 max / $740 min for 2026–27; SAI cutoff $14,790; FAFSA required | Nothing material |
| TEXAS Grant | [THECB FY 2027 grant amounts memo](https://reportcenter.highered.texas.gov/correspondence/departmental-correspondence/texas-grant-and-teog-fiscal-year-2027-grant-amounts/); [FY 2027 State Financial Aid Guidelines](https://reportcenter.highered.texas.gov/agency-publication/guidelines-manuals/fiscal-year-2027-state-financial-aid-guidelines/); [FY 2026 program guidelines](https://reportcenter.highered.texas.gov/agency-publication/guidelines-manuals/toward-excellence-access-success-texas-fy-2026-program-guidelines/) | 2026–27 max $5,399/semester, $16,197/year (public universities and health-related institutions); eligibility list | Eligibility list taken from the FY 2026 guidelines; renewal rules not shown |
| ESA Foundation Scholarships | [ESA scholarships](https://www.epsilonsigmaalpha.org/scholarships); [Application system](https://scholarship.epsilonsigmaalpha.org/) | No membership needed; Sept 1 – Feb 1 window (Feb 1, 2027); $5 processing fee per scholarship; 119 awards totaling $97,850 in 2026 | Amounts and criteria differ by scholarship |
| PHCC Educational Foundation | [Scholarship program](https://www.phccfoundation.org/scholarship-program/); [Application](https://phccfoundation.org/scholarships) | Tracks, approved majors, legal U.S. resident rule, May 1, 2027 deadline, application opens January | No minimum GPA listed |
| Federal Work-Study | [StudentAid.gov: Work-Study](https://studentaid.gov/understand-aid/types/work-study) | Need-based; full- or part-time; FAFSA; at least federal minimum wage; limited funds | Nothing material |
| Workforce Pell Grant | [ed.gov final rule announcement](https://www.ed.gov/about/news/press-release/us-department-of-education-issues-final-rule-create-new-workforce-pell-grant-program); [FSA: Pell for workforce programs](https://fsapartners.ed.gov/sites/default/files/attachments/2026-03/Pell%20Eligibility%20for%20Workforce%20Programs.pdf) | 150–599 clock hours, 8 to under 15 weeks; began July 1, 2026; prorated; FAFSA | Approved programs vary by state |
| Amazon Career Choice | [About Amazon: Career Choice FAQ](https://www.aboutamazon.com/news/workplace/career-choice-free-education-for-amazon-employees) | Most U.S. hourly employees after 90 days; prepaid tuition up to an annual amount | Annual dollar cap is not published (previous "$5,250" removed) |
| Ernest A. Mantzel Foundation Loan | [Texas Comptroller: Frost Bank Programs](https://comptroller.texas.gov/programs/education/msp/funding/aid/view/FrostPrograms/) | $8,000 zero-interest loan; full-time students at Texas colleges; until funds run out; call for application instructions | Not confirmed on Frost Bank's own site; repayment schedule not published |
| UT Dallas TA/RA Tuition Waiver | [UTD Financial Aid: TA/RA](https://finaid.utdallas.edu/aid-programs/exemptions-and-waivers/teaching-and-research-assistants/); [UTD Graduate Education](https://graduate.utdallas.edu/ra-ta/) | Non-resident grad TAs/RAs pay resident tuition; half-time, 9 hours, 3.0 GPA; automatic | Dollar value depends on hours and rates (previous "$750" removed) |
| American Opportunity Tax Credit | [IRS: AOTC and LLC](https://www.irs.gov/credits-deductions/individuals/education-credits-aotc-and-llc); [Publication 970](https://www.irs.gov/publications/p970); [2026 Form 8863 instructions (draft)](https://www.irs.gov/pub/irs-dft/i8863--dft.pdf) | Up to $2,500; up to $1,000 refundable; four-year limit; 2026 MAGI $80k–$90k / $160k–$180k | 2026 figures are from draft instructions |
| Student Loan Interest Deduction | [Publication 970](https://www.irs.gov/publications/p970); [Rev. Proc. 2025-32](https://www.irs.gov/pub/irs-drop/rp-25-32.pdf) | Up to $2,500; 2026 MAGI phase-out $85k–$100k (single) / $175k–$205k (joint) | Nothing material |

Removed entries: "Education Grant", "Employment Benefit" and "Financial Support" were fictional placeholders with no provider. They were removed at the team's direction (DP6 Stage A).
