# Pranay Dasari

## Profile

- Full Stack Engineer (SDE-1) at Aapmor Technologies, Hyderabad, India
- 3+ years building enterprise apps; 10+ projects
- Email: pranay0880@gmail.com
- LinkedIn: https://www.linkedin.com/in/pranay-dasari0880/
- GitHub: https://github.com/pranay0880
- Strengths: frontend lead, microfrontend architecture, RBAC, application ownership end to end, mentoring
- Works across the stack: TypeScript frontends; PostgreSQL and MongoDB backends; focus on scalable, modular architecture and clean data flows
- Built AI-powered features (translation, chatbot) that make products accessible across languages and regions
- Background: civil engineering; postgraduate from NIT Warangal; self-taught web developer
- Interests: anime and code; always learning

## Anime and the site's easter eggs

- Hobby: watching anime
- Favourite character: Zoro, for his Loyality, discipline, fearless, sacrifice, loyalty and straightforwardness, quiet and protective
- The site's anime touches are his way of mixing that hobby with code
- Vegapunk (the chat assistant): named after Dr. Vegapunk, the genius scientist in One Piece known for his extraordinary intelligence; a smart assistant felt like the right fit for the name
- Lost Zoro: a Zoro sprite wanders around the page, keeps getting lost, looks around confused and naps; a nod to Zoro's famously bad sense of direction in One Piece
- Navbar chase: Garp chases Luffy across the navigation bar, as he does in One Piece
- Contact section: Luffy spots a piece of meat and dives for it, a nod to his love of food

## Career

- 2023: taught himself web development (JavaScript, React, Python, HTML & CSS)
- Sep 2023: joined Aapmor as Full Stack Developer (SDE-1); delivered MERN features end to end on Johnson & Johnson and Nexus; learned API integration, code quality and release discipline
- 2024: core contributor; introduced microfrontends across 4 J&J modules; major contributor to Nexus and Aapmor Blogs
- 2025: frontend lead on Liberty Dental Plan; mentored 4 junior developers through code review and guidance; set team development conventions; turned client requirements into technical specs
- 2026 (current): architecture-level work; designed the Performance Management System, led the Aapmor website and Shiftlyn architecture; built SkillCheck end to end; still contributing to J&J and LDP

## Skills

- Frontend (primary): React, Next.js, TypeScript, JavaScript, Tailwind CSS, Material UI
- Architecture (proficient): microfrontends, system design, responsive design, performance optimization
- Backend (proficient): Node.js, Express, REST APIs, Socket.IO, Redis, Kafka
- Databases (proficient): MongoDB, PostgreSQL, SQL
- Auth & security (proficient): OAuth/SSO, JWT, RBAC, audit logging, KPI metrics
- Cloud, quality & tools (familiar): Azure, GitHub Actions, Jest, accessibility (WCAG), Lighthouse, Git, Jira

## Projects

### Liberty Dental Plan (2025 to present, live)

- What: individual dental-plan sales platform; public storefront (shop plans by state, find a dentist, check out online) plus admin dashboard (plans, FAQs, procedure copays, content pages, approvals)
- Problem: buyers needed to compare and buy plans online; the business needed to change plans and content without a code release, with sign-off and a record of changes
- Role: frontend lead and top contributor on the Sales app (storefront and admin, both in production); contributor to the LDP main site (CMS pages, admin tools)
- Built: shopping, dentist search, checkout with hand-off to hosted payment and return; admin approvals and audit history
- Architecture: Next.js App Router with separate route groups for storefront and protected admin; backend-for-frontend route handlers keep service credentials on the server; OTP login, role-based admin, approval workflow, version history, audit logs; state-aware server-rendered plan pages with Contentful and SEO metadata; standalone build to Azure App Service via an Azure pipeline that runs tests first
- Decisions: redesigned checkout around the customer (clearer steps, quicker form); restructured admin so changes are easy to view, edit, submit, approve and version
- Impact: customers buy plans online; business teams update plans and content themselves with full audit trail; 250+ automated test files gate every CI build
- Stack: Next.js, React, TypeScript, KendoReact, Bootstrap, Contentful, SQL, Jest

### Johnson & Johnson (2023 to present)

- What: enterprise SAP modernization; legacy SAP workflows rebuilt as React interfaces for internal J&J users
- Problem: workflows lived in legacy SAP screens, and one app held every feature, so any change redeployed everything
- Built: React interfaces; microfrontend architecture across 4 modules, each with its own build and deployment pipeline; AI-driven translation; KPI analytics dashboard for logs
- Architecture: React + Material UI frontends over Node.js APIs with Redis and MongoDB
- Decision: split into independently deployed microfrontends, trading more pipeline setup for teams releasing without waiting on each other
- Impact: 500,000+ users; no full-app redeploys and less deployment downtime; localized into 22 languages
- Stack: React, Node.js, MongoDB, Redis, Material UI, microfrontends, AI translation

### SkillCheck (2026 to present, live at https://skillcheck.aapmor.com/)

- What: Aapmor's in-house platform for testing developers' skills with multiple-choice, written and coding questions
- Problem: a fair way to test skills, including real coding, without answer keys leaking, test links being forwarded or tests taken on a second device
- Role: built the whole application, from requirements to deployment: requirements, architecture, every feature (test taking, question bank, grading, admin tools, access control), CI/CD and the Azure deployment
- Built: question bank tagged by skill and level (Easy, Medium, Hard); 165 questions covering 8 roles; four ready-made 55-mark papers; coding questions in a Monaco editor in JavaScript or Python (Pyodide in the browser) with visible and hidden test cases; written answers marked by admins; test links for all employees, chosen roles or selected people, verified with an emailed 6-digit code and locked to one browser; super admins and department leads with scoped access, lockouts and password reset; audit and error logs
- Integrity: enforced fullscreen; one device at a time (heartbeat); shuffled questions and options; tab-switch tracking; server-side timer with autosave and auto-submit
- Architecture: Next.js 16 App Router with Cache Components, TypeScript, Tailwind CSS, MongoDB; answer keys and hidden test cases never reach the browser; submitted code runs in a sandboxed Web Worker with network access removed and per-case timeouts; signed httpOnly cookies; emailed codes over SMTP (Nodemailer); MongoDB TTL indexes expire codes and logs; GitHub Actions checks every change and deploys to Azure App Service
- Decision: code is graded in the admin's browser sandbox, not on the server, so untrusted code can't reach server secrets; the server recomputes the score from pass/fail results so it can't be inflated
- Impact: used for skill assessments across the team; department leads run tests and mark results for their own teams
- Stack: Next.js, TypeScript, Tailwind CSS, MongoDB, Monaco Editor, Pyodide, Nodemailer, Azure, GitHub Actions

### Aapmor Blogs (2024 to present, live at https://blogs.aapmor.com/)

- What: internal blog platform; write, preview, edit, delete and share blogs; likes, comments, saving; trending, most-liked and most-viewed sections; admin panel for users, content and winner announcements
- Role: major contributor across the stack (editor, publishing flow, discovery, admin); implemented OTP login and JWT auth
- Built: real-time notifications via Socket.IO; React-Quill rich-text editor; light/dark mode; Lottie animations
- Decision: push notifications over Socket.IO instead of client polling, keeping likes and comments live without loading the API
- Impact: used across the company
- Stack: React, Node.js, MongoDB, Socket.IO, React-Quill, JWT, Lottie, Material UI

### Performance Management System (2024 to present)

- What: role-based platform for employee performance and learning goals
- Problem: reviews across four levels of hierarchy needed one consistent, auditable process instead of scattered feedback
- Role: designed the architecture, core modules, weighted scoring engine and multi-level approval workflow
- Built: 4 roles (Admin, Manager, Lead, Employee) with granular permissions; quarterly evaluation cycles; scoring that combines competency and technical goals into one score; achievement tracking with role-based feedback and notifications; admin analytics (trends, team comparisons, goal completion); audit logging on user actions
- Impact: one platform runs quarterly evaluations for all four roles; every action traceable
- Stack: React, Node.js, MongoDB, REST API, Material UI, Chart.js

### Nexus (internal platform, 2023 to present)

- What: one platform for employees, access control and recruitment
- Role: major contributor across all 3 domains
- Built: RBAC with 4 roles (Super Admin, Admin, Lead, Employee) and role-specific dashboards; user add/edit/delete with audit trails; recruitment (new joiners, interview scheduling, selection workflow); OpenAI chatbot answering employee questions from internal docs
- Decision: SSO through AuthX instead of a separate login, so one identity works across tools
- Stack: React, Node.js, MongoDB, Material UI, TypeScript, AuthX, OpenAI, REST API

### Aapmor website

- Led development of the company website; focus on performance, accessibility, interactive UI and smooth UX
- Introduced microfrontends to decouple features for independent deployment
- Stack includes React and Framer Motion

### Shiftlyn (https://shiftlyn.com/)

- SaaS app for team scheduling, shift management and availability tracking
- Led its architecture and requirements, turning scheduling needs into the system design

### Personal portfolio (V1 2024, V2 2026; live at https://pranaydasari.in/)

- V1: React portfolio with career timeline, skills and project gallery, on Vercel (https://pradeep-dasari.vercel.app/)
- V2: designed and built, UI to infrastructure; Next.js App Router, TypeScript, Tailwind CSS, Framer Motion (spring physics, scroll-driven timeline); sticky-note skill cards; light/dark mode; responsive
- Contact form: React Hook Form + Zod, one schema validating client and server; MongoDB storage with per-submission email status; Resend email
- AI assistant: Vegapunk, a Gemini-powered chat assistant that answers visitors' questions about Pranay from a knowledge document stored in MongoDB (with a fallback to the site's content); rate limited per IP; instant replies for greetings; saves visitors' questions and flags unanswered ones so the knowledge can be improved
- Hosting: Vercel, with MongoDB Atlas for data
