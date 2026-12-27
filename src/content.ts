import type { IconType } from "react-icons";
import {
  SiAndroid, SiAndroidstudio, SiCloudflare, SiFastapi, SiNextdotjs, SiPython, SiSqlite, SiTailwindcss, SiGooglecloud, SiGooglecloudstorage, SiGooglepubsub, SiClaude, SiAxios, SiDocker, SiFigma, SiFirebase, SiGit, SiGithub, SiGooglegemini, SiJavascript, SiIntellijidea, SiNodedotjs, SiOpenjdk,
  SiJetpackcompose, SiKotlin, SiKtor, SiMui, SiPostgresql, SiPostman, SiReact, SiTypescript, SiVite,
} from "react-icons/si";

export const me = {
  first: "Eshwar",
  last: "Kadam",
  email: "eshwarkadam20861@gmail.com",
  phone: "+91 7719897892",
  linkedin: "https://www.linkedin.com/in/eshwar-kadam-496b5b236",
  github: "https://github.com/eshwarkadam",
  location: "Pune, India",
};

export const services = [
  {
    n: "01", title: "Mobile apps", bg: "bg-lav", icon: SiAndroid,
    text: "Native Kotlin & Jetpack Compose apps: fast, offline-first, clean architecture and store-ready.",
    points: ["Kotlin & Compose", "Offline-first", "Play Store release"],
  },
  {
    n: "02", title: "Backend & APIs", bg: "bg-butter", icon: SiKtor,
    text: "Ktor REST APIs on PostgreSQL with auth, caching and clean docs, built to be easy for mobile and web to consume.",
    points: ["Ktor & Coroutines", "PostgreSQL", "Auth & caching"],
  },
  {
    n: "03", title: "Google Cloud", bg: "bg-sage", icon: SiGooglecloud,
    text: "Deploy and run services on GCP: containers on Cloud Run, managed databases, storage, and CI/CD that ships on every push.",
    points: ["Cloud Run", "Cloud SQL & Storage", "CI/CD"],
  },
  {
    n: "04", title: "AI features", bg: "bg-peach", icon: SiGooglegemini,
    text: "Add Gemini-powered features to apps: smart assistants, summaries and chat grounded in your own data.",
    points: ["Gemini & Claude APIs", "RAG", "LLM routing"],
  },
];

type Tool = { name: string; icon?: IconType };
export const toolkit: { title: string; note: string; bg: string; icon: IconType; tools: Tool[] }[] = [
  {
    title: "Mobile", note: "Native Android apps with clean, testable architecture.", bg: "bg-lav", icon: SiAndroid,
    tools: [{ name: "Kotlin", icon: SiKotlin }, { name: "Java", icon: SiOpenjdk }, { name: "Jetpack Compose", icon: SiJetpackcompose }, { name: "MVVM" }, { name: "Room DB" }, { name: "Retrofit" }],
  },
  {
    title: "Backend", note: "Fast, secure REST APIs and data layers.", bg: "bg-butter", icon: SiKtor,
    tools: [{ name: "Ktor", icon: SiKtor }, { name: "Coroutines" }, { name: "Node.js", icon: SiNodedotjs }, { name: "REST APIs" }, { name: "PostgreSQL", icon: SiPostgresql }, { name: "SQL" }, { name: "Python", icon: SiPython }, { name: "FastAPI", icon: SiFastapi }],
  },
  {
    title: "Web", note: "Responsive dashboards and admin panels.", bg: "bg-sage", icon: SiReact,
    tools: [{ name: "React", icon: SiReact }, { name: "JavaScript", icon: SiJavascript }, { name: "Material-UI", icon: SiMui }, { name: "Vite", icon: SiVite }, { name: "Axios", icon: SiAxios }, { name: "Recharts" }, { name: "TypeScript", icon: SiTypescript }, { name: "Next.js", icon: SiNextdotjs }, { name: "Tailwind CSS", icon: SiTailwindcss }],
  },
  {
    title: "Cloud & DevOps", note: "Deploy, scale and monitor in production.", bg: "bg-peach", icon: SiGooglecloud,
    tools: [{ name: "Cloud Run", icon: SiGooglecloud }, { name: "Cloud SQL" }, { name: "Cloud Storage", icon: SiGooglecloudstorage }, { name: "Pub/Sub", icon: SiGooglepubsub }, { name: "Firebase", icon: SiFirebase }, { name: "Docker", icon: SiDocker }],
  },
  {
    title: "AI", note: "Practical AI features inside real products.", bg: "bg-peri", icon: SiGooglegemini,
    tools: [{ name: "Gemini API", icon: SiGooglegemini }, { name: "Google Generative AI" }, { name: "Prompt design" }, { name: "Claude API", icon: SiClaude }, { name: "RAG" }, { name: "Embeddings" }],
  },
  {
    title: "Workflow", note: "Tools for building, testing and shipping.", bg: "bg-lav", icon: SiGit,
    tools: [{ name: "Git", icon: SiGit }, { name: "GitHub", icon: SiGithub }, { name: "Android Studio", icon: SiAndroidstudio }, { name: "IntelliJ IDEA", icon: SiIntellijidea }, { name: "Postman", icon: SiPostman }, { name: "Figma", icon: SiFigma }],
  },
];

export const jobs = [
  { role: "Software Engineer", where: "VKS Infotech Pvt. Ltd. (Anireysoft) · Pune", when: "Dec 2024 - Present", current: true },
  { role: "Android Developer Intern", where: "VKS Infotech Pvt. Ltd. (Anireysoft) · Pune", when: "Sep 2024 - Nov 2024" },
];

export const highlights = [
  { title: "End-to-end products", text: "Build mobile apps, web dashboards and cloud backends end to end, from first commit to production." },
  { title: "Scalable backends", text: "Design REST APIs with Ktor and PostgreSQL, with caching, auth and Dockerised deploys." },
  { title: "Real-time & multilingual", text: "Ship real-time data sync, push notifications and multi-language support." },
  { title: "Cloud-ready delivery", text: "Deploy and run services on Google Cloud and Firebase, with CI/CD that ships on every push." },
];

export const featured = {
  title: "Anirey Academy",
  kind: "Ed-tech platform, team product at Anireysoft",
  problem: "Schools juggle separate tools for exams, fees, staff and learning, and teachers lose hours to marking papers by hand.",
  role: "Software engineer on a team, working across the Kotlin backend, the React portal and the Android app.",
  built: [
    { title: "AI grading", text: "Marks scanned handwritten answer sheets, with results the teacher can review and edit." },
    { title: "School operations", text: "Backend and web screens for fees, payroll, staff attendance and exam results." },
    { title: "Web portal", text: "React pages for schools, teachers and parents, from exam setup to report PDFs." },
    { title: "Maths practice on Android", text: "Interactive practice questions in Kotlin, in English and Marathi." },
  ],
  decision: "An AI marker should not guess quietly. Unclear or missing work is flagged for the teacher, and sheets interrupted by a server restart are picked up and graded again.",
  tags: ["Kotlin", "Ktor", "PostgreSQL", "React", "Android", "Firebase", "Cloud Run", "Gemini API", "Claude API"],
  link: "https://play.google.com/store/apps/details?id=com.anireysoft.anireyacademy",
  proof: "1K+ downloads on Google Play",
};

export const hiringFaq = [
  { q: "What roles are you looking for?", a: "Software engineer roles in Android, backend, full-stack or AI application development." },
  { q: "Are you open to relocation?", a: "Yes, anywhere in India. I'm based in Pune now." },
  { q: "Do you work remotely?", a: "Yes. Remote, hybrid and on-site all work for me." },
];

export const projects = [
  {
    kind: "AI Backend · Kotlin",
    title: "Kotlin AI Router",
    problem: "App code that calls one LLM vendor directly breaks when that vendor is down, slow or too expensive for the job.",
    decisions: [
      "Configure by job, not vendor: each purpose has its own token budget and ordered failover chain.",
      "Retry sits below failover: a 429 or 5xx is retried with backoff and jitter before moving on; a 400 is never retried.",
      "Every response reports provider, model, tokens and estimated cost, so spend is visible per call.",
    ],
    desc: "Ktor service that puts one interface in front of several LLM vendors (Gemini, Claude). Each purpose gets its own model and failover chain, with retries on transient errors and per-call token and cost telemetry.",
    tags: ["Kotlin", "Ktor", "Coroutines", "Gemini API", "Claude API", "Docker"],
    icons: [SiKotlin, SiKtor, SiGooglegemini, SiDocker],
    bg: "bg-lav",
    link: "https://github.com/eshwarkadam/kotlin-ai-router",
    file: "Router.kt",
    code: ["suspend fun complete(purpose: String, prompt: String)", "  : Completion {", "  for (step in chain(purpose)) {", "    val p = providers[step.provider] ?: continue", "    runCatching { return p.complete(prompt, step.model) }", "  }", "  error(\"all providers failed\")", "}"],
  },
  {
    kind: "RAG · Python",
    title: "RAG Starter",
    problem: "Answers from your own documents are useless if nobody can check where they came from.",
    decisions: [
      "Chunks break at paragraph or sentence boundaries and overlap by 200 characters, so answers that straddle a break stay findable.",
      "The model is told to refuse: if the sources lack the answer, the API says grounded: false instead of guessing.",
      "No vector database on purpose: an exhaustive SQLite cosine scan behind a VectorStore interface, swappable for pgvector later.",
    ],
    desc: "Ask questions about your own PDFs and get answers with citations to the document and page. Boundary-aware chunking with overlap, Gemini embeddings, SQLite vector search and grounded answers served by FastAPI.",
    tags: ["Python", "FastAPI", "Gemini Embeddings", "SQLite", "RAG", "Docker"],
    icons: [SiPython, SiFastapi, SiSqlite, SiGooglegemini],
    bg: "bg-butter",
    link: "https://github.com/eshwarkadam/rag-starter",
    file: "rag.py",
    code: ["async def ask(self, question: str) -> Answer:", "    vec = self._embedder.embed(question)", "    hits = self._store.search(vec, k=5)", "    text = await self._generate(question, hits)", "    return Answer(text, hits, grounded=bool(hits))"],
  },
  {
    kind: "Web · Frontend",
    title: "Portfolio Website",
    problem: "A portfolio has seconds to show who I am, what I build and how to reach me, on any device.",
    decisions: [
      "Fully static export served from Cloudflare's edge: no server to run, fast everywhere.",
      "All content lives in one typed data file, so every page and design version stays in sync.",
      "Every push to GitHub deploys automatically, so updates ship in minutes.",
    ],
    desc: "This site: a Next.js and Tailwind CSS portfolio with scroll and mouse-driven animations, statically exported and deployed on Cloudflare with automatic deploys from GitHub.",
    tags: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Motion", "Cloudflare"],
    icons: [SiNextdotjs, SiReact, SiTailwindcss, SiCloudflare],
    bg: "bg-sage",
    link: "https://github.com/eshwarkadam/Portfolio",
    file: "page.tsx",
    code: ["<Reveal>", "  <h2>Turning complexity", "    into <Em>clean software.</Em>", "  </h2>", "</Reveal>"],
  },
];


export const education = [
  { title: "M.Sc. Computer Science", where: "Advanced algorithms, software engineering, mobile development", meta: "2023 - 2025", score: "CGPA 8.5" },
  { title: "B.Sc. Computer Science", where: "Padmashri Vikhe Patil College, Pravaranagar", meta: "2020 - 2023", score: "CGPA 8.2" },
];
