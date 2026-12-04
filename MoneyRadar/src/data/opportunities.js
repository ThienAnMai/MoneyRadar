// Opportunity catalog shown throughout Money Radar.
//
// DP6 Stage B (B01): every entry was checked against official provider or
// government sources on Dec 4, 2026 (see `verification` on each entry and
// SOURCES.md). Values that official sources did not state are left as
// "Varies" / "Not stated" instead of being guessed, and each entry lists what
// could not be confirmed in `verification.notes`.
//
// Stable IDs from earlier versions are kept so saved records stay valid.
//
// amount.kind:   'up-to' | 'range' | 'fixed' | 'varies'
// amount.comparable: true only for cash awards that do not have to be repaid
//   (grants and scholarships), so amount sorting never treats a loan, a tax
//   deduction or an employer benefit as the same kind of money.
// deadline.kind: 'date' (ISO date, local calendar day) | 'rolling' | 'varies' | 'tax'

export const CHECKED_ON = '2026-12-04';

export const CATEGORIES = [
  { id: 'EDUCATION', label: 'Education', description: 'Scholarships, grants and tuition help for school.' },
  { id: 'EMPLOYMENT', label: 'Work & training', description: 'Paid work-study, job training and employer education benefits.' },
  { id: 'TAX', label: 'Tax benefits', description: 'Credits and deductions you claim on your federal tax return.' },
  { id: 'LOAN', label: 'Loans', description: 'Money you borrow and must repay.' },
];

export const OPPORTUNITIES = [
  {
    id: 'federal-pell-grant',
    title: 'Federal Pell Grant',
    provider: 'U.S. Department of Education (Federal Student Aid)',
    category: 'EDUCATION',
    benefitType: 'Grant',
    summary: 'Federal grant for undergraduates with financial need. It usually does not have to be repaid.',
    audience: 'Undergraduates with financial need who submit the FAFSA',
    description:
      'The largest federal grant for college. Your school uses your FAFSA results, cost of attendance and enrollment to set your award. Applicants whose Student Aid Index (SAI) is $14,790 or higher are not eligible for 2026–27.',
    amount: { kind: 'up-to', max: 7395, min: 740, period: 'year', comparable: true, asOf: '2026–27 award year', isCurrent: true, note: '2026–27 award year (July 1, 2026 to June 30, 2027). The minimum award is $740.' },
    deadline: { kind: 'varies', label: 'Submit the FAFSA each year', note: 'File the FAFSA for each award year. School and state aid deadlines can be earlier than the federal one.' },
    requirements: [
      'Undergraduate student with financial need',
      'Submit the FAFSA for each award year',
      'Student Aid Index (SAI) below $14,790 for 2026–27',
      'Pell eligibility is limited to the equivalent of 12 semesters over your lifetime',
    ],
    costs: 'No application fee.',
    documents: ['FAFSA'],
    howToApply: ['Submit the FAFSA.', "Your school's financial aid office calculates and offers your award."],
    links: [
      { label: 'Federal Pell Grants (StudentAid.gov)', url: 'https://studentaid.gov/understand-aid/types/grants/pell' },
      { label: '2026–27 maximum and minimum awards (FSA Partner Connect)', url: 'https://fsapartners.ed.gov/knowledge-center/library/dear-colleague-letters/2026-01-30/2026-27-federal-pell-grant-maximum-and-minimum-award-amounts' },
    ],
    verification: { checkedOn: CHECKED_ON, notes: null },
  },
  {
    id: 'texas-grant',
    title: 'TEXAS Grant (Toward EXcellence, Access & Success)',
    provider: 'Texas Higher Education Coordinating Board, awarded by Texas public universities',
    category: 'EDUCATION',
    benefitType: 'Grant',
    summary: 'State grant for Texas residents with financial need who attend a Texas public university.',
    audience: 'Texas residents with financial need, at least three-quarter time, without a bachelor’s degree',
    description:
      'A need-based grant funded by the State of Texas. Colleges award it to eligible students from their state allocation, so funding is limited and awards are not guaranteed. Students may receive up to three grants (fall, spring and summer) in an academic year.',
    amount: { kind: 'up-to', max: 5399, period: 'semester', comparable: true, asOf: '2026–27 maximum', isCurrent: true, note: 'Up to $16,197 for the 2026–27 year at public universities and health-related institutions. Schools set individual awards and may award less.' },
    deadline: { kind: 'varies', label: 'Apply early; set by your school', note: 'There is no single program deadline. File the FAFSA or TASFA early, because schools award limited funds to eligible students first.' },
    requirements: [
      'Texas resident',
      'Show financial need',
      'Enrolled at least three-quarter time in an undergraduate program',
      'Has not earned a bachelor’s degree',
      'Registered with Selective Service, or exempt',
      'No felony conviction',
      'Applied for available financial aid (FAFSA or TASFA)',
    ],
    costs: 'No application fee.',
    documents: ['FAFSA, or TASFA if not eligible for federal aid'],
    howToApply: ['Submit the FAFSA, or the TASFA if you are not eligible for federal aid.', "Ask your college's financial aid office whether you are being considered."],
    links: [
      { label: 'TEXAS Grant FY 2026 program guidelines (THECB)', url: 'https://reportcenter.highered.texas.gov/agency-publication/guidelines-manuals/toward-excellence-access-success-texas-fy-2026-program-guidelines/' },
      { label: 'FY 2027 (2026–27) grant amounts memo (THECB)', url: 'https://reportcenter.highered.texas.gov/correspondence/departmental-correspondence/texas-grant-and-teog-fiscal-year-2027-grant-amounts/' },
      { label: 'FY 2027 State Financial Aid Guidelines (THECB)', url: 'https://reportcenter.highered.texas.gov/agency-publication/guidelines-manuals/fiscal-year-2027-state-financial-aid-guidelines/' },
    ],
    verification: { checkedOn: CHECKED_ON, notes: 'Eligibility list is from the FY 2026 program guidelines. Renewal rules (satisfactory progress, continued need) are not shown here.' },
  },
  {
    id: 'esa-foundation',
    title: 'Epsilon Sigma Alpha (ESA) Foundation Scholarships',
    provider: 'Epsilon Sigma Alpha Foundation',
    category: 'EDUCATION',
    benefitType: 'Scholarship',
    summary: 'Many scholarships through one online application. You do not need to be an ESA member.',
    audience: 'Students going to or already in college; criteria vary by scholarship',
    description:
      'The ESA Foundation awards numerous scholarships each year from one online application. Selection considers character, leadership, service, financial need and academic ability, plus any criteria set by an individual scholarship donor.',
    amount: { kind: 'varies', label: 'Varies by scholarship', comparable: false, note: 'Each scholarship lists its own amount. In 2026 the Foundation awarded 119 scholarships totaling $97,850.' },
    deadline: { kind: 'date', date: '2027-02-01', label: 'Feb 1, 2027', note: 'Applications are accepted Sept 1 to Feb 1 (11:00 p.m. MST) each year.' },
    requirements: [
      'ESA membership is not required',
      'Each scholarship sets its own criteria (check the application)',
    ],
    costs: '$5 processing fee for each scholarship you apply for. Creating an account and searching is free.',
    documents: null,
    howToApply: ['Apply online on the ESA Foundation scholarship site between Sept 1 and Feb 1.'],
    links: [
      { label: 'ESA scholarships (official)', url: 'https://www.epsilonsigmaalpha.org/scholarships' },
      { label: 'Online application', url: 'https://scholarship.epsilonsigmaalpha.org/' },
    ],
    verification: { checkedOn: CHECKED_ON, notes: 'Enrollment and residency rules differ by scholarship; check each listing.' },
  },
  {
    id: 'phcc-scholarship',
    title: 'PHCC Educational Foundation Scholarship Program',
    provider: 'PHCC Educational Foundation (Plumbing-Heating-Cooling Contractors)',
    category: 'EDUCATION',
    benefitType: 'Scholarship',
    summary: 'Scholarships for plumbing, HVACR, mechanical construction and related majors or apprenticeships.',
    audience: 'Full-time students or apprentices in approved plumbing, HVACR or mechanical fields',
    description:
      'Three tracks: PHCC-approved plumbing or HVACR apprenticeships, full-time two-year or trade school programs, and full-time four-year degree programs in approved majors. In 2026 the Foundation offered 80 awards totaling up to $200,000. At most four employees from one employer can win in a year.',
    amount: { kind: 'varies', label: 'Varies by award', comparable: false, note: 'Individual amounts vary (for example, some awards are $5,000). 2026 awards totaled up to $200,000 across 80 winners.' },
    deadline: { kind: 'date', date: '2027-05-01', label: 'May 1, 2027', note: 'The 2027 application period opens in January.' },
    requirements: [
      'Legal U.S. resident (Canadian citizen apprentices in a PHCC-approved program also qualify)',
      'Full-time in an approved major: plumbing or HVACR, mechanical construction management, mechanical engineering, mechanical CAD design, or business management',
      'Or enrolled in a PHCC-approved apprenticeship while working full-time for a PHCC member contractor',
      'Letters of recommendation',
    ],
    costs: 'No application fee stated.',
    documents: ['Letters of recommendation (employer and/or academic)'],
    howToApply: ['Apply online through the Foundation’s application platform when it opens in January.', 'Questions: scholarships@naphcc.org.'],
    links: [
      { label: 'PHCC scholarship program (official)', url: 'https://www.phccfoundation.org/scholarship-program/' },
      { label: 'Application (opens January 2027)', url: 'https://phccfoundation.org/scholarships' },
    ],
    verification: { checkedOn: CHECKED_ON, notes: 'The 2027 application opens in January; no minimum GPA is listed on the official page.' },
  },
  {
    id: 'federal-work-study',
    title: 'Federal Work-Study (FWS)',
    provider: 'U.S. Department of Education, through participating colleges',
    category: 'EMPLOYMENT',
    benefitType: 'Work-study job',
    summary: 'Part-time jobs for students with financial need, paid at least the federal minimum wage.',
    audience: 'Undergraduate, graduate or professional students with financial need',
    description:
      'FWS lets students earn money for school through part-time jobs, often on campus or in community service. Awards depend on your need, your school’s funding, and whether you had FWS before. Funds are limited, so an award is not guaranteed.',
    amount: { kind: 'varies', label: 'Earnings vary', comparable: false, note: 'You are paid for hours worked, at least the federal minimum wage, up to your award amount.' },
    deadline: { kind: 'varies', label: 'Submit the FAFSA early', note: 'The FAFSA is the only way to be considered. Schools award limited funds, so apply early.' },
    requirements: [
      'Undergraduate, graduate or professional student with financial need',
      'Full-time or part-time enrollment at a participating school',
      'Submit the FAFSA',
      'Maintain satisfactory academic progress',
    ],
    costs: 'No application fee.',
    documents: ['FAFSA'],
    howToApply: ['Submit the FAFSA and indicate interest in work-study.', 'If offered, find an eligible job through your school.'],
    links: [{ label: 'Work-Study Jobs (StudentAid.gov)', url: 'https://studentaid.gov/understand-aid/types/work-study' }],
    verification: { checkedOn: CHECKED_ON, notes: null },
  },
  {
    id: 'workforce-pell',
    title: 'Workforce Pell Grant',
    provider: 'U.S. Department of Education',
    category: 'EMPLOYMENT',
    benefitType: 'Grant',
    summary: 'Pell Grant money for approved short-term job-training programs that began July 1, 2026.',
    audience: 'Pell-eligible students in approved 8- to 15-week workforce programs',
    description:
      'Workforce Pell extends Pell Grants to short job-training programs of 150–599 clock hours that last at least 8 weeks but less than 15 weeks. Programs must be approved by the state governor and the U.S. Department of Education. Because programs are short, awards are prorated, and students in these programs cannot receive other federal student aid.',
    amount: { kind: 'varies', label: 'Prorated Pell award', comparable: false, note: 'Prorated from the Pell Grant; the full-year Pell maximum for 2026–27 is $7,395.' },
    deadline: { kind: 'varies', label: 'Submit the FAFSA', note: 'A FAFSA is required for each year of enrollment.' },
    requirements: [
      'Enroll in an approved workforce program (150–599 clock hours, 8 to under 15 weeks)',
      'Be eligible for a Pell Grant through the FAFSA',
      'Counts toward the 12-semester lifetime Pell limit',
    ],
    costs: 'No application fee.',
    documents: ['FAFSA for each year of enrollment'],
    howToApply: ['Find a program approved for Workforce Pell in your state.', 'Submit the FAFSA and ask the program’s financial aid office about your award.'],
    links: [
      { label: 'Final rule announcement (ed.gov)', url: 'https://www.ed.gov/about/news/press-release/us-department-of-education-issues-final-rule-create-new-workforce-pell-grant-program' },
      { label: 'Pell eligibility for workforce programs (FSA)', url: 'https://fsapartners.ed.gov/sites/default/files/attachments/2026-03/Pell%20Eligibility%20for%20Workforce%20Programs.pdf' },
    ],
    verification: { checkedOn: CHECKED_ON, notes: 'Approved programs differ by state and are still being added. The official fact sheet could not be opened.' },
  },
  {
    id: 'amazon-career-choice',
    title: 'Amazon Career Choice',
    provider: 'Amazon',
    category: 'EMPLOYMENT',
    benefitType: 'Employer education benefit',
    summary: 'Amazon prepays tuition for eligible employees for degrees, certificates and skills training.',
    audience: 'Most U.S. Amazon hourly employees after 90 days of employment',
    description:
      'Amazon prepays tuition and reimburses books and fees up to an annual amount for programs including college degrees, industry certifications, English, high school completion and GED. Participants are not required to stay at Amazon after finishing.',
    amount: { kind: 'varies', label: 'Prepaid tuition up to an annual cap', comparable: false, note: 'Amazon does not state the annual dollar cap in its public FAQ.' },
    deadline: { kind: 'rolling', label: 'No deadline', note: 'Available while you remain an eligible employee.' },
    requirements: [
      'Amazon employee (most U.S. hourly full-time and part-time employees)',
      'At least 90 days of employment',
      'Salaried U.S. employees at Level 4 and above are being added',
    ],
    costs: 'No application fee stated.',
    documents: null,
    howToApply: ['Sign up through Amazon’s internal Career Choice portal or ask your HR team.'],
    links: [{ label: 'Career Choice FAQ (About Amazon)', url: 'https://www.aboutamazon.com/news/workplace/career-choice-free-education-for-amazon-employees' }],
    verification: { checkedOn: CHECKED_ON, notes: 'The Career Choice website could not be opened (certificate error). The annual cap is not public.' },
  },
  {
    id: 'frost-bank',
    title: 'Ernest A. Mantzel Foundation Zero-Interest Student Loan',
    provider: 'Ernest A. Mantzel Foundation, through Frost Bank student loan programs',
    category: 'LOAN',
    benefitType: 'Loan',
    summary: 'An $8,000 zero-interest loan for full-time students at Texas colleges and universities.',
    audience: 'Full-time undergraduate or graduate students at any Texas college or university',
    description:
      'A zero-interest student loan listed among Frost Bank’s student loan programs. It is a loan, so it must be repaid. Funds are offered until they run out.',
    amount: { kind: 'fixed', max: 8000, comparable: false, note: 'Loan principal. It must be repaid; repayment terms are not published.' },
    deadline: { kind: 'rolling', label: 'Until funds run out', note: 'Offered until funds are exhausted.' },
    requirements: [
      'Undergraduate or graduate student',
      'Enrolled full-time',
      'Attends a college or university in Texas',
    ],
    costs: 'Zero interest. Repayment terms are not published; ask the lender before borrowing.',
    documents: null,
    repayment: 'Must be repaid. The loan is zero-interest; the repayment schedule is not published.',
    howToApply: ['Call or email Frost Bank student loan programs for application instructions: 409-770-5665 or studentloans@frostbank.com (Galveston).'],
    links: [{ label: 'Frost Bank Programs listing (Texas Comptroller)', url: 'https://comptroller.texas.gov/programs/education/msp/funding/aid/view/FrostPrograms/' }],
    verification: { checkedOn: CHECKED_ON, notes: 'Verified from the Texas Comptroller’s listing only. Frost Bank’s own site did not confirm the program is still open.' },
  },
  {
    id: 'utd-tuition-waiver',
    title: 'UT Dallas TA/RA Tuition Waiver (Non-resident Graduate Students)',
    provider: 'The University of Texas at Dallas, Office of Financial Aid',
    category: 'EDUCATION',
    benefitType: 'Tuition waiver',
    summary: 'Non-resident graduate TAs and RAs at UT Dallas can pay in-state tuition.',
    audience: 'Non-resident UT Dallas graduate students employed at least half-time as a TA or RA',
    description:
      'Eligible non-resident graduate teaching and research assistants are charged resident (in-state) tuition. Students are considered automatically each term they hold the position. If the assistantship ends before Census Day, the waiver is canceled and full tuition is due.',
    amount: { kind: 'varies', label: 'Pay in-state tuition', comparable: false, note: 'Savings equal the difference between non-resident and resident tuition for your hours.' },
    deadline: { kind: 'varies', label: 'Automatic each term', note: 'Applied automatically each term you hold an eligible assistantship.' },
    requirements: [
      'Non-resident graduate student at UT Dallas',
      'Employed at least half-time as a teaching or research assistant in a position related to your degree',
      'Enrolled in at least 9 hours in a long semester',
      'Cumulative GPA of 3.0 or higher and good academic standing',
    ],
    costs: 'No application fee.',
    documents: null,
    howToApply: ['Assistantships are hired through your academic department.', 'The Office of Financial Aid applies the waiver automatically.'],
    links: [
      { label: 'Teaching and research assistants (UT Dallas Financial Aid)', url: 'https://finaid.utdallas.edu/aid-programs/exemptions-and-waivers/teaching-and-research-assistants/' },
      { label: 'Assistantships (UT Dallas Graduate Education)', url: 'https://graduate.utdallas.edu/ra-ta/' },
    ],
    verification: { checkedOn: CHECKED_ON, notes: 'The dollar value depends on your hours and current tuition rates, which are not listed here.' },
  },
  {
    id: 'american-opportunity-credit',
    title: 'American Opportunity Tax Credit (AOTC)',
    provider: 'Internal Revenue Service (IRS)',
    category: 'TAX',
    benefitType: 'Tax credit',
    summary: 'A federal tax credit of up to $2,500 per student for the first four years of college.',
    audience: 'Students (or their parents) paying college costs in the first four years',
    description:
      'A credit for qualified education expenses: 100% of the first $2,000 and 25% of the next $2,000. Forty percent (up to $1,000) is refundable for most people, so you may get it back even if you owe no tax. Some students under 24 cannot claim the refundable part.',
    amount: { kind: 'up-to', max: 2500, period: 'student per year', comparable: false, asOf: '2026 tax year (IRS draft Form 8863 instructions)', isCurrent: true, note: 'Tax credit, not a cash award. Up to $1,000 may be refundable.' },
    deadline: { kind: 'tax', label: 'Claim on your tax return', note: 'Claim it with Form 8863 when you file your federal income tax return.' },
    requirements: [
      'Pursuing a degree or credential, enrolled at least half-time for at least one academic period',
      'In the first four years of higher education',
      'Can be claimed for no more than four tax years per student',
      'Income limit (2026 tax year): credit phases out with MAGI of $80,000–$90,000 (single) or $160,000–$180,000 (joint)',
    ],
    costs: 'No fee to claim.',
    documents: ['Form 8863, filed with your federal tax return'],
    howToApply: ['File Form 8863 with your federal tax return.'],
    links: [
      { label: 'Education credits: AOTC and LLC (IRS)', url: 'https://www.irs.gov/credits-deductions/individuals/education-credits-aotc-and-llc' },
      { label: '2026 Form 8863 instructions, draft (IRS)', url: 'https://www.irs.gov/pub/irs-dft/i8863--dft.pdf' },
    ],
    verification: { checkedOn: CHECKED_ON, notes: '2026 income limits come from the IRS draft 2026 Form 8863 instructions; confirm against the final instructions when filing.' },
  },
  {
    id: 'student-loan-interest',
    title: 'Student Loan Interest Deduction',
    provider: 'Internal Revenue Service (IRS)',
    category: 'TAX',
    benefitType: 'Tax deduction',
    summary: 'Deduct up to $2,500 of student loan interest you paid, without itemizing.',
    audience: 'People paying interest on a qualified student loan',
    description:
      'Reduces your taxable income by the interest you paid on qualified student loans during the year, up to $2,500. You do not need to itemize. It is a deduction, so it lowers taxable income rather than paying you cash.',
    amount: { kind: 'up-to', max: 2500, period: 'year', comparable: false, asOf: '2026 tax year (IRS Rev. Proc. 2025-32)', isCurrent: true, note: 'Deduction from taxable income, not cash. The smaller of $2,500 or the interest you paid.' },
    deadline: { kind: 'tax', label: 'Claim on your tax return', note: 'Claim it when you file your federal income tax return.' },
    requirements: [
      'Paid interest on a qualified student loan during the tax year',
      'Income limit (2026 tax year): phases out with MAGI of $85,000–$100,000 (single) or $175,000–$205,000 (joint)',
    ],
    costs: 'No fee to claim.',
    documents: null,
    howToApply: ['Use the interest amount from your lender’s statement when you file your federal return.'],
    links: [
      { label: 'Publication 970: Tax Benefits for Education (IRS)', url: 'https://www.irs.gov/publications/p970' },
      { label: 'Rev. Proc. 2025-32: 2026 inflation adjustments (IRS)', url: 'https://www.irs.gov/pub/irs-drop/rp-25-32.pdf' },
    ],
    verification: { checkedOn: CHECKED_ON, notes: 'Publication 970 shows 2025 rules; the 2026 income range comes from Rev. Proc. 2025-32.' },
  },
];

export const OPPORTUNITY_IDS = new Set(OPPORTUNITIES.map((o) => o.id));

export function findOpportunity(id) {
  return OPPORTUNITIES.find((o) => o.id === id) ?? null;
}

export function categoryInfo(id) {
  return CATEGORIES.find((c) => c.id === id) ?? { id, label: id, description: '' };
}
