import type { CSSProperties } from "react"
import { Github, Linkedin } from "lucide-react"
import { AlertLab } from "@/components/alert-lab"
import { ContactForm } from "@/components/contact-form"
import { Dock } from "@/components/dock"
import { Motion } from "@/components/motion"
import { Lit, Title } from "@/components/text"
import { ToTop } from "@/components/to-top"
import { shieldPolygon } from "@/lib/shield"
import { EMAIL, GITHUB, LINKEDIN, certifications, jobs, learning, projects, skills } from "@/lib/portfolio"

const shapes = { "--closed": shieldPolygon(0), "--open": shieldPolygon(15) } as CSSProperties
const name = ["Ahmed", "Mohammed"]
// which side each project slides in from. They sit in rows of 2, 3, 2 and 2.
const sides = ["left", "right", "left", "up", "right", "left", "right", "left", "right"]

export default function Portfolio() {
  return (
    <>
      <Motion />
      <main style={shapes}>
        {/* the first screen stays behind while Beacon-Tower slides over it */}
        <div>
          <section id="home" className="hero">
            <AlertLab />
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
              <p>SOC analyst in Hyderabad. I investigate alerts and attack my own servers for practice.</p>
              <div className="social">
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

          <section id="projects" className="beacon">
            <img
              src="/images/beacon-2560.webp"
              srcSet="/images/beacon-1440.webp 1440w, /images/beacon-2560.webp 2560w, /images/beacon-3840.webp 3840w"
              sizes="max(100vw, 160vh)"
              alt="The lighthouse from the Beacon-Tower website, with its beam over the sea at night"
              loading="lazy"
            />
            <div className="beacon-text">
              <h2 data-slide="left">Beacon-Tower</h2>
              <p data-slide="right">Reads CISA and SANS threat reports and scores each clue out of 100.</p>
              <p className="beacon-links" data-slide="up">
                <a href="https://beacon-tower-lac.vercel.app">Open the site</a>
                <a href={`${GITHUB}/Beacon-Tower`}>See the code</a>
              </p>
            </div>
          </section>
        </div>

        <section className="wrap more-labs">
          <h2 className="sr-only">More projects</h2>
          <div className="labs">
            {projects.map((lab, i) => (
              <a key={lab.name} href={lab.link} className="lab" data-reveal data-slide={sides[i % sides.length]}>
                <span className="shot">
                  <img src={`/images/labs/${lab.image}.jpg`} alt={lab.alt} />
                </span>
                <h3>{lab.name}</h3>
                <p>{lab.text}</p>
              </a>
            ))}
          </div>
        </section>

        <section id="about" className="wrap about">
          <Title>About</Title>
          <Lit>
            I finished my B.Tech in Computer Science and Engineering in 2025. Most of what I know about attacks comes
            from my home labs. I set up a server, attack it from Kali, and then try to find myself in the logs. I also
            write small automations for the steps I get tired of repeating.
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
            <p data-slide="left">Hiring for a SOC role, or curious about one of the labs? Send me a message.</p>
            <p className="links" data-slide="left">
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <a href={GITHUB}>GitHub</a>
              <a href={LINKEDIN}>LinkedIn</a>
            </p>
          </div>
          <div data-slide="right">
            <ContactForm />
          </div>
        </section>
      </main>
      <Dock />
      <ToTop />
    </>
  )
}
