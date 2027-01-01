import type { CSSProperties } from "react"
import { FileText, Github, Linkedin } from "lucide-react"
import { ContactForm } from "@/components/contact-form"
import { Dock } from "@/components/dock"
import { Motion } from "@/components/motion"
import { ShieldTunnel } from "@/components/shield-tunnel"
import { Lit, Title } from "@/components/text"
import { ToTop } from "@/components/to-top"
import { shieldPolygon } from "@/lib/shield"
import {
  EMAIL,
  GITHUB,
  LINKEDIN,
  RESUME,
  cases,
  certifications,
  jobs,
  learning,
  otherProjects,
  projects,
  skills,
} from "@/lib/portfolio"

const shapes = { "--closed": shieldPolygon(0), "--open": shieldPolygon(15) } as CSSProperties
const name = ["Ahmed", "Mohammed"]

export default function Portfolio() {
  return (
    <>
      <Motion />
      <main style={shapes}>
        <section id="home" className="hero">
          <picture>
            <source media="(max-width: 820px)" srcSet="/images/tunnel-phone.webp" />
            <img
              src="/images/tunnel-2560.webp"
              srcSet="/images/tunnel-1440.webp 1440w, /images/tunnel-2560.webp 2560w, /images/tunnel-3840.webp 3840w"
              sizes="max(100vw, 178vh)"
              alt=""
              fetchPriority="high"
            />
          </picture>
          <ShieldTunnel />
          <div className="hero-text">
            <h1 aria-label={`Hey there, I'm ${name.join(" ")}`}>
              <small aria-hidden>Hey there, I&apos;m</small>
              {name.map((part) => (
                <span key={part} aria-hidden>
                  {[...part].map((letter, i) => (
                    <b key={i}>{letter}</b>
                  ))}
                </span>
              ))}
            </h1>
            <p>I&apos;m looking for my first SOC analyst job. I investigate alerts, and attack my own servers for practice.</p>
            <div className="social">
              <a href={RESUME} target="_blank" rel="noreferrer">
                <FileText aria-hidden />
                Resume
              </a>
              <a href={GITHUB} target="_blank" rel="noreferrer">
                <Github aria-hidden />
                GitHub
              </a>
              <a href={LINKEDIN} target="_blank" rel="noreferrer">
                <Linkedin aria-hidden />
                LinkedIn
              </a>
            </div>
          </div>
        </section>

        <section id="experience" className="wrap">
          <Title>Experience</Title>
          <div className="jobs">
            {jobs.map((job) => (
              <article key={job.role}>
                <div>
                  <h3>{job.role}</h3>
                  <p>{job.place}</p>
                  <p className="when">{job.when}</p>
                </div>
                <div>
                  {job.points.map((point) => (
                    <Lit key={point}>{point}</Lit>
                  ))}
                </div>
              </article>
            ))}
          </div>
          <h3 className="cases-title" data-reveal>
            Three cases, start to finish
          </h3>
          <p data-reveal>From a SOC simulator and sample logs, so I can show all of it.</p>
          <div className="cases">
            {cases.map((item) => (
              <article key={item.name} data-reveal>
                <h4>{item.name}</h4>
                <p className="source">{item.source}</p>
                <dl>
                  <dt>What fired</dt>
                  <dd>{item.fired}</dd>
                  <dt>What I checked</dt>
                  <dd>{item.checked}</dd>
                  <dt>What I decided</dt>
                  <dd>{item.decided}</dd>
                </dl>
                <a href={item.link}>{item.label}</a>
              </article>
            ))}
          </div>
        </section>

        <div id="projects">
          <section className="wrap more-labs">
            <Title>Detection projects</Title>
            <div className="labs">
              {projects.map((lab) => (
                <a key={lab.name} href={lab.link} className="lab" data-reveal>
                  <span className="shot">
                    <img src={`/images/labs/${lab.image}.jpg`} alt={lab.alt} />
                  </span>
                  <h3>{lab.name}</h3>
                  <p>{lab.text}</p>
                </a>
              ))}
            </div>
          </section>

          <section className="beacon">
            <img
              src="/images/beacon-2560.webp"
              srcSet="/images/beacon-1440.webp 1440w, /images/beacon-2560.webp 2560w, /images/beacon-3840.webp 3840w"
              sizes="max(100vw, 160vh)"
              alt="The lighthouse from the Beacon-Tower website, with its beam over the sea at night"
              loading="lazy"
            />
            <div className="beacon-text" data-reveal>
              <h2>Beacon-Tower</h2>
              <p>Reads CISA and SANS threat reports and scores each clue out of 100.</p>
              <p className="beacon-links">
                <a href="https://beacon-tower-lac.vercel.app">Open the site</a>
                <a href={`${GITHUB}/Beacon-Tower`}>See the code</a>
              </p>
            </div>
          </section>

          <section className="wrap">
            <Title>Other projects</Title>
            <div className="others">
              {otherProjects.map((item) => (
                <a key={item.name} href={item.link} data-reveal>
                  <h3>{item.name}</h3>
                  <p>{item.text}</p>
                </a>
              ))}
            </div>
          </section>
        </div>

        <section id="about" className="wrap about">
          <Title>About</Title>
          <Lit>
            I finished my B.Tech in Computer Science and Engineering in 2025. Most of what I know about attacks comes from
            my home labs. I set up a server, attack it from Kali, and then try to find myself in the logs. I also write
            small automations for the steps I get tired of repeating. For web attacks I practise in the PortSwigger labs,
            and I&apos;m still looking for my first bug bounty finding.
          </Lit>
        </section>

        <section id="currently" className="wrap">
          <Title>Currently learning</Title>
          <div className="bands">
            {[learning.slice(0, 2), learning.slice(2)].map((items) => (
              <div key={items[0]} className="band">
                {[0, 1, 2, 3].map((copy) => (
                  <p key={copy} aria-hidden={copy > 0}>
                    {items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section id="skills" className="wrap about">
          <Title>Skills</Title>
          <dl className="skills">
            {skills.map(([name, tools]) => (
              <div key={name} data-reveal>
                <dt>{name}</dt>
                <dd className="decode">{tools}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="certifications" className="wrap">
          <Title>Certifications</Title>
          <dl className="certs">
            {certifications.map(([name, when]) => (
              <div key={name} data-reveal>
                <dt>{name}</dt>
                <dd>{when}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="contact" className="wrap contact">
          <div>
            <Title>Contact</Title>
            <p data-reveal>Hiring for a SOC role, or curious about one of the labs? Send me a message.</p>
            <p className="links" data-reveal>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <a href={RESUME}>Resume (PDF)</a>
              <a href={GITHUB}>GitHub</a>
              <a href={LINKEDIN}>LinkedIn</a>
            </p>
          </div>
          <div data-reveal>
            <ContactForm />
          </div>
        </section>
      </main>
      <Dock />
      <ToTop />
    </>
  )
}
