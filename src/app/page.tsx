import { Geist } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { FaLinkedin } from "react-icons/fa";
import { LuArrowDown, LuArrowRight, LuArrowUpRight, LuMail, LuMenu, LuPhone } from "react-icons/lu";
import { SiGithub } from "react-icons/si";
import { education, featured, highlights, hiringFaq, jobs, me, projects, services, toolkit } from "@/content";
import { ContactForm, Reveal } from "@/fx";

const sans = Geist({ variable: "--pro-sans", subsets: ["latin"] });

const NAV = [["About", "about"], ["Experience", "experience"], ["Featured", "work"], ["Projects", "projects"], ["Skills", "skills"], ["Contact", "contact"]] as const;

const FACTS = [
  ["Experience", "2+ years, software engineer"],
  ["Focus", "Android, backend, cloud and AI"],
  ["Education", "M.Sc. Computer Science, CGPA 8.5"],
  ["Based in", me.location],
];

/** One editorial row: numbered label on the left, content on the right. */
function Section({ id, n, label, title, children, tint }: { id: string; n: string; label: string; title: string; children: ReactNode; tint?: boolean }) {
  return (
    <section id={id} className={`scroll-mt-16 ${tint ? "bg-white" : ""}`}>
      <div className="mx-auto grid max-w-6xl gap-8 border-t border-black/[0.08] px-5 py-20 md:grid-cols-[200px_1fr] md:gap-12 md:py-28">
        <p className="text-sm text-[#5b6070]">
          <span className="font-semibold text-[#0f766e]">{n}</span> {label}
        </p>
        <div className="min-w-0">
          <Reveal>
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">{title}</h2>
          </Reveal>
          {children}
        </div>
      </div>
    </section>
  );
}

function Node({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-lg border border-black/15 bg-white px-4 py-3">
      <p className="font-semibold">{title}</p>
      <p className="mt-0.5 text-sm text-[#4a4f5e]">{text}</p>
    </div>
  );
}

/** Request flow of kotlin-ai-router: stacked on small screens, left to right on large ones. */
function RouterDiagram() {
  const arrow = <LuArrowDown aria-hidden className="mx-auto my-2 shrink-0 text-lg text-[#0f766e] lg:mx-2 lg:my-0 lg:-rotate-90" />;
  return (
    <figure className="mt-7">
      <figcaption className="text-sm font-semibold">How a request flows</figcaption>
      <ol className="mt-3 flex flex-col lg:flex-row lg:items-center">
        <li className="lg:flex-1"><Node title="Request" text="Purpose and prompt" /></li>
        <li className="lg:flex lg:flex-1 lg:items-center">{arrow}<div className="lg:flex-1"><Node title="Router" text="Picks the chain" /></div></li>
        <li className="lg:flex lg:flex-[1.4] lg:items-center">
          {arrow}
          <div className="lg:flex-1">
            <Node title="1. Gemini" text="Up to 3 attempts" />
            <p className="flex items-center justify-center gap-1.5 py-2 text-sm text-[#4a4f5e]"><LuArrowDown aria-hidden className="text-[#0f766e]" /> If it still fails</p>
            <Node title="2. Claude" text="Fallback" />
          </div>
        </li>
        <li className="lg:flex lg:flex-[1.2] lg:items-center">{arrow}<div className="lg:flex-1"><Node title="Response" text="Text, model, tokens, cost" /></div></li>
      </ol>
    </figure>
  );
}

export default function Home() {
  return (
    <div className={`${sans.variable} min-h-screen bg-[#fafaf7] text-[#0b1020]`} style={{ fontFamily: "var(--pro-sans)" }}>
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-[#fafaf7]/85 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3.5">
          <a href="#top" className="flex items-center gap-2.5 font-semibold md:whitespace-nowrap">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#0b1020] text-sm text-white">EK</span>
            Eshwar Kadam
          </a>
          <nav className="ml-auto hidden gap-4 text-[15px] text-[#5b6070] md:flex lg:gap-7" aria-label="Main">
            {NAV.map(([label, id]) => <a key={id} href={`#${id}`} className="transition hover:text-[#0b1020]">{label}</a>)}
          </nav>
          <a href="/Eshwar-Kadam-Resume.pdf" target="_blank" rel="noreferrer" className="ml-auto rounded-lg bg-[#0b1020] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#0f766e] md:ml-0">
            Resume
          </a>
          <details className="relative md:hidden">
            <summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-lg border border-black/10" aria-label="Menu"><LuMenu /></summary>
            <nav className="absolute top-12 right-0 flex w-48 flex-col rounded-xl border border-black/10 bg-white p-2 shadow-lg" aria-label="Mobile">
              {NAV.map(([label, id]) => <a key={id} href={`#${id}`} className="rounded-lg px-3 py-2.5 hover:bg-black/5">{label}</a>)}
            </nav>
          </details>
        </div>
      </header>

      <main id="top">
        {/* hero: static on first paint */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-16 pb-16 md:grid-cols-[1.25fr_0.75fr] md:pt-24 md:pb-24">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-[#3d4252]">
              <span className="h-2 w-2 rounded-full bg-[#16a34a]" /> Open to new roles
            </p>
            <h1 className="mt-6 text-[2.6rem] leading-[1.08] font-semibold tracking-tight md:text-[3.75rem]">
              Software engineer building <span className="text-[#0f766e]">apps, APIs and AI features</span> that ship.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#4a4f5e]">
              I&apos;m Eshwar. I build Android apps, REST APIs and cloud backends end to end, from the first commit to production, and add AI where it helps.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#work" className="inline-flex items-center gap-2 rounded-lg bg-[#0f766e] px-5 py-3 font-medium text-white transition hover:bg-[#115e59]">
                View my work <LuArrowRight />
              </a>
              <a href="/Eshwar-Kadam-Resume.pdf" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-black/15 bg-white px-5 py-3 font-medium transition hover:border-black/40">
                View resume <LuArrowUpRight />
              </a>
            </div>
            <div className="mt-8 flex items-center gap-1 text-[#5b6070]">
              <a href={me.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="grid h-10 w-10 place-items-center rounded-lg text-xl transition hover:bg-black/5 hover:text-[#0b1020]"><SiGithub /></a>
              <a href={me.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="grid h-10 w-10 place-items-center rounded-lg text-xl transition hover:bg-black/5 hover:text-[#0b1020]"><FaLinkedin /></a>
              <a href={`mailto:${me.email}`} aria-label="Email" className="grid h-10 w-10 place-items-center rounded-lg text-xl transition hover:bg-black/5 hover:text-[#0b1020]"><LuMail /></a>
            </div>
          </div>

          <Image
            src="/portrait-expo.webp"
            alt="Eshwar Kadam"
            width={960}
            height={1200}
            priority
            sizes="(min-width: 768px) 380px, 100vw"
            className="mx-auto aspect-[4/5] w-full max-w-[380px] rounded-2xl object-cover"
          />
        </section>

        {/* quick facts for skimming recruiters */}
        <div className="mx-auto max-w-6xl px-5 pb-16">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-6 border-t border-black/[0.08] pt-8 md:grid-cols-4">
            {FACTS.map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-[#5b6070]">{k}</dt>
                <dd className="mt-1 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <Section id="about" n="01" label="What I do" title="End to end, from idea to production." tint>
          <Reveal>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#4a4f5e]">
              One engineer across the stack: the app people use, the API behind it, the cloud it runs on, and the AI that makes it smarter.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {services.map((s) => (
              <Reveal key={s.title}>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-[#4a4f5e]">{s.text}</p>
                <p className="mt-3 text-sm text-[#5b6070]">{s.points.join(" · ")}</p>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section id="experience" n="02" label="Experience" title="Where I've worked.">
          <ol className="mt-10 divide-y divide-black/[0.08]">
            {jobs.map((j) => (
              <li key={j.role} className="py-8 first:pt-0">
                <Reveal>
                  <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
                    <h3 className="text-xl font-semibold">{j.role}</h3>
                    <p className="text-sm text-[#5b6070]">{j.when.replace(" - ", " to ")}</p>
                  </div>
                  <p className="mt-1 text-[#4a4f5e]">{j.where.replace(" · ", ", ")}</p>
                  {j.current && (
                    <ul className="mt-5 list-disc space-y-2.5 pl-5 leading-relaxed text-[#3d4252] marker:text-[#0f766e]">
                      {highlights.map((h) => (
                        <li key={h.title}><span className="font-medium text-[#0b1020]">{h.title}.</span> {h.text}</li>
                      ))}
                    </ul>
                  )}
                </Reveal>
              </li>
            ))}
          </ol>

          <h3 className="mt-12 text-sm font-semibold text-[#5b6070]">Education</h3>
          <ul className="mt-4 divide-y divide-black/[0.08]">
            {education.map((e) => (
              <li key={e.title} className="flex flex-col justify-between gap-1 py-5 sm:flex-row sm:items-baseline">
                <div>
                  <p className="font-semibold">{e.title}</p>
                  <p className="mt-0.5 text-sm text-[#4a4f5e]">{e.where}</p>
                </div>
                <p className="shrink-0 text-sm text-[#5b6070]">{e.meta.replace(" - ", " to ")} · {e.score}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="work" n="03" label="Featured work" title={featured.title} tint>
          <Reveal>
            <p className="mt-2 text-[#5b6070]">{featured.kind}</p>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#3d4252]">{featured.problem}</p>
            <p className="mt-4 max-w-2xl leading-relaxed text-[#3d4252]">
              <span className="font-medium text-[#0b1020]">My role: </span>{featured.role}
            </p>
          </Reveal>
          <h3 className="mt-10 text-lg font-semibold">What I worked on</h3>
          <dl className="mt-5 grid gap-x-12 gap-y-7 sm:grid-cols-2">
            {featured.built.map((b) => (
              <div key={b.title}>
                <dt className="font-semibold">{b.title}</dt>
                <dd className="mt-1.5 leading-relaxed text-[#4a4f5e]">{b.text}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-10 text-lg font-semibold">A key decision</h3>
          <p className="mt-2 max-w-2xl leading-relaxed text-[#3d4252]">{featured.decision}</p>
          <p className="mt-8 text-sm text-[#5b6070]">{featured.tags.join(" · ")}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a href={featured.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-medium transition hover:border-black/40">
              View on Google Play <LuArrowUpRight />
            </a>
            <p className="text-sm text-[#4a4f5e]">{featured.proof}</p>
          </div>
        </Section>

        <Section id="projects" n="04" label="Projects" title="Open-source projects.">
          <Reveal>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#4a4f5e]">
              Code you can read, run and fork. Each one notes the problem and the trade-offs I chose.
            </p>
          </Reveal>
          <div className="mt-12 space-y-6">
            {projects.map((p) => (
              <Reveal key={p.title}>
                <article className="overflow-hidden rounded-xl border border-black/[0.1] bg-white">
                  <div className="p-6 md:p-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h3 className="text-2xl font-semibold tracking-tight">{p.title}</h3>
                      <p className="text-sm text-[#5b6070]">{p.kind}</p>
                    </div>
                    <p className="mt-4 leading-relaxed text-[#3d4252]">
                      <span className="font-medium text-[#0b1020]">The problem: </span>{p.problem}
                    </p>
                    <p className="mt-5 text-sm font-semibold">Key decisions</p>
                    <ul className="mt-2 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[#3d4252] marker:text-[#0f766e]">
                      {p.decisions.map((d) => <li key={d}>{d}</li>)}
                    </ul>
                    {p.title === "Kotlin AI Router" && <RouterDiagram />}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-sm text-[#5b6070]">{p.tags.join(" · ")}</p>
                      <a href={p.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-medium transition hover:border-black/40">
                        <SiGithub /> View code <LuArrowUpRight />
                      </a>
                    </div>
                  </div>
                  <div className="border-t border-black/[0.08] bg-[#0b1020] px-6 py-5 md:px-8">
                    <p className="font-mono text-xs text-white/50">{p.file}</p>
                    <pre className="mt-3 overflow-x-auto font-mono text-[13px] leading-relaxed text-[#d7e6e1]">{p.code.join("\n")}</pre>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="mt-6 rounded-xl bg-[#0b1020] p-6 text-white md:p-8">
            <h3 className="text-2xl font-semibold tracking-tight">Can you fool an AI?</h3>
            <p className="mt-3 max-w-xl leading-relaxed text-white/75">
              A puzzle game against a real neural network. It reads digits well, but change the right square and it sees a 9 where you see a 5. Finding that square is the hard part.
            </p>
            <Link href="/play" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#5eead4] px-5 py-3 font-medium text-[#0b1020] transition hover:bg-[#99f6e4]">
              Play the puzzle <LuArrowRight />
            </Link>
          </div>
        </Section>

        <Section id="skills" n="05" label="Skills" title="Tools I use every day." tint>
          <dl className="mt-10 divide-y divide-black/[0.08]">
            {toolkit.map((t) => (
              <div key={t.title} className="grid gap-2 py-5 sm:grid-cols-[180px_1fr] sm:gap-8">
                <dt className="font-semibold">{t.title}</dt>
                <dd className="leading-relaxed text-[#3d4252]">{t.tools.map((x) => x.name).join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id="faq" n="06" label="Hiring FAQ" title="Quick answers for recruiters.">
          <dl className="mt-10 divide-y divide-black/[0.08]">
            {hiringFaq.map((f) => (
              <div key={f.q} className="grid gap-2 py-5 sm:grid-cols-[260px_1fr] sm:gap-8">
                <dt className="font-semibold">{f.q}</dt>
                <dd className="leading-relaxed text-[#3d4252]">{f.a}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <section id="contact" className="scroll-mt-16 px-3 pb-20 md:px-5 md:pb-28">
          <div className="mx-auto max-w-6xl rounded-2xl bg-[#0b1020] text-white">
            <div className="grid gap-12 p-7 md:grid-cols-2 md:p-14">
              <div>
                <p className="text-sm text-white/60"><span className="font-semibold text-[#5eead4]">07</span> Contact</p>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">Let&apos;s work together.</h2>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-white/75">
                  Hiring for a role or planning a product? Send a message and I&apos;ll reply within 1 to 2 days.
                </p>
                <ul className="mt-10 space-y-3">
                  {[
                    [LuMail, me.email, `mailto:${me.email}`],
                    [LuPhone, me.phone, `tel:${me.phone.replace(/\s/g, "")}`],
                    [FaLinkedin, "LinkedIn", me.linkedin],
                    [SiGithub, "GitHub", me.github],
                  ].map(([I, label, href]) => {
                    const Icon = I as typeof LuMail;
                    const external = String(href).startsWith("http");
                    return (
                      <li key={String(label)}>
                        <a href={String(href)} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} className="inline-flex items-center gap-3 py-1 text-white/85 transition hover:text-white">
                          <Icon className="text-lg text-white/60" /> {String(label)}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
              {/* ContactForm reads its accent from these theme variables */}
              <div style={{ "--color-sun": "#5eead4", "--color-ink-deep": "#0b1020" } as CSSProperties}>
                <ContactForm email={me.email} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-black/[0.08] px-5 py-8 text-sm text-[#5b6070] md:flex-row">
        <p>© {new Date().getFullYear()} Eshwar Kadam. Software Engineer, Pune.</p>
        <a href="#top" className="transition hover:text-[#0b1020]">Back to top</a>
      </footer>
    </div>
  );
}
