import type { CSSProperties } from "react"
import { ContactForm } from "@/components/contact-form"
import { Dock } from "@/components/dock"
import { Motion } from "@/components/motion"
import { ShieldTunnel } from "@/components/shield-tunnel"
import { Lit, Title } from "@/components/text"
import { shieldPolygon } from "@/lib/shield"
import { EMAIL, GITHUB, LINKEDIN, certifications, jobs, labs, learning, more, skills } from "@/lib/portfolio"

const shapes = { "--closed": shieldPolygon(0), "--open": shieldPolygon(15) } as CSSProperties
const name = ["Mohammed", "Ahmed"]

export default function Portfolio() {
  return (
    <>
      <Motion />
      <main style={shapes}>
        <div id="stage" className="stage">
          <div className="pin">
            <section id="beacon" className="beacon">
              <img src="/images/labs/beacon.jpg" alt="The Beacon-Tower home page" />
              <div className="beacon-text">
                <h2>Beacon-Tower</h2>
                <p>Reads CISA and SANS threat reports and scores each clue out of 100.</p>
                <a href="https://beacon-tower-lac.vercel.app">Open the site</a>
              </div>
            </section>
            <section className="hero">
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
                <p>SOC analyst in Hyderabad. I investigate alerts and attack my own servers for practice.</p>
              </div>
            </section>
          </div>
        </div>

        <section id="projects" className="wrap">
          <h2 className="sr-only">Projects</h2>
          <div className="labs">
            {labs.map((lab) => (
              <a key={lab.name} href={lab.link} className="lab" data-reveal>
                <span className="shot">
                  <img src={`/images/labs/${lab.image}.jpg`} alt={lab.alt} />
                </span>
                <h3>{lab.name}</h3>
                <p>{lab.text}</p>
              </a>
            ))}
          </div>
          <div className="rows">
            {more.map((item) => (
              <a key={item.name} href={item.link} className="row" data-reveal>
                <h3>{item.name}</h3>
                <p>{item.text}</p>
              </a>
            ))}
          </div>
        </section>

        <section id="about" className="wrap about">
          <Title>About</Title>
          <Lit>
            I finished my B.Tech in Computer Science and Engineering in 2025. Most of what I know about attacks comes from
            my home labs. I set up a server, attack it from Kali, and then try to find myself in the logs. I also write
            small automations for the steps I get tired of repeating.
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

        <div id="certifications" />
        <section className="wrap certs-room">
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

        <div className="last">
          <span id="contact" className="contact-mark" />
          <div className="last-pin">
            <section className="gate">
              <svg className="rims" aria-hidden>
                <path />
                <path />
                <path />
                <path />
              </svg>
              <div className="face wrap contact">
                <div>
                  <h2>Contact</h2>
                  <p>Hiring for a SOC role, or curious about one of the labs? Send me a message.</p>
                  <p className="links">
                    <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                    <a href={GITHUB}>GitHub</a>
                    <a href={LINKEDIN}>LinkedIn</a>
                  </p>
                </div>
                <ContactForm />
              </div>
            </section>
          </div>
        </div>
      </main>
      <Dock />
    </>
  )
}
