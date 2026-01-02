"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { sendEmail } from "./actions/send-email"
import {
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  Shield,
  Bug,
  Code,
  Database,
  Cloud,
  Award,
  ChevronRight,
  Coffee,
  Menu,
  X,
  Plus,
  Clock,
  Lock,
} from "lucide-react"

export default function Portfolio() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("home")
  const [showPhone, setShowPhone] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [formData, setFormData] = useState({ name: "", email: "", message: "" })
  const [formStatus, setFormStatus] = useState("")
  const [currentTime, setCurrentTime] = useState("")

  const [showProjectForm, setShowProjectForm] = useState(false)
  const [showCertForm, setShowCertForm] = useState(false)
  const [showSimForm, setShowSimForm] = useState(false)
  const [showLearningForm, setShowLearningForm] = useState(false)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [formInputs, setFormInputs] = useState({
    title: "",
    description: "",
    link: "",
    company: "",
    skills: "",
    date: "",
    name: "",
    icon: "",
  })

  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [loginInput, setLoginInput] = useState({ password: "" })

  const [showAboutForm, setShowAboutForm] = useState(false)
  const [showSkillsForm, setShowSkillsForm] = useState(false)
  const [aboutText, setAboutText] = useState(
    "I'm Ahmed from Hyderabad, a cybersecurity graduate with a Bachelor's in Computer Science and Engineering. I focus on SOC operations, SIEM monitoring, and incident response, bringing a calm, methodical approach to investigations.\n\nThrough hands‑on labs and real‑world style scenarios like Let's Defend, I've practiced log analysis, alert triage, and response workflows. I enjoy turning noisy data into clear action so teams can stay ahead of threats.\n\nOutside work, I keep learning new security tools and build small automations to make workflows cleaner and faster.",
  )

  const [skillsToEdit, setSkillsToEdit] = useState([
    { icon: Shield, name: "SIEM & SOC", desc: "Security monitoring, threat hunting" },
    { icon: Bug, name: "Incident Response", desc: "Threat investigation, forensics" },
    { icon: Code, name: "Python", desc: "Security automation, scripting" },
    { icon: Database, name: "MySQL", desc: "Database security" },
    { icon: Cloud, name: "Cloud Security", desc: "Oracle Cloud, IAM" },
    { icon: Shield, name: "IAM & DLP", desc: "Identity & data protection" },
  ])

  const roles = ["SOC Analyst (L1)", "Incident Responder", "SIEM Engineer"]
  const [roleIndex, setRoleIndex] = useState(0)
  const [typed, setTyped] = useState("")
  const [deleting, setDeleting] = useState(false)
  const [speed, setSpeed] = useState(85) // ms

  const navItems = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "currently", label: "Currently" },
    { id: "skills", label: "Skills" },
    { id: "projects", label: "Projects" },
    { id: "certifications", label: "Certifications" },
    { id: "contact", label: "Contact" },
  ]

  const skills = [
    { icon: Shield, name: "SIEM & SOC", desc: "Security monitoring, threat hunting" },
    { icon: Bug, name: "Incident Response", desc: "Threat investigation, forensics" },
    { icon: Code, name: "Python", desc: "Security automation, scripting" },
    { icon: Database, name: "MySQL", desc: "Database security" },
    { icon: Cloud, name: "Cloud Security", desc: "Oracle Cloud, IAM" },
    { icon: Shield, name: "IAM & DLP", desc: "Identity & data protection" },
  ]

  const [projects, setProjects] = useState([
    {
      title: "Live SOC Monitoring",
      description:
        "Real-time security alert monitoring and investigation in a simulated SOC environment. Performed triage, threat hunting, and incident response using SIEM dashboards.",
      tags: ["SIEM", "Threat Hunting", "Log Analysis", "Incident Response"],
      link: "https://app.letsdefend.io/my-rewards/detail/816c8e0d-08cc-48f8-8c74-03bf2f468080",
      type: "certificate",
    },
    {
      title: "AI-Powered College Chatbot",
      description:
        "Built an intelligent chatbot using React and OpenAI API to handle student queries and provide automated support for college website visitors.",
      tags: ["React", "OpenAI API", "JavaScript", "Vercel"],
      link: "https://nnrg-chatbot-hz2g.vercel.app/",
      type: "live",
    },
    {
      title: "Personal Portfolio Website",
      description:
        "Designed and developed a cozy, responsive portfolio with animated navigation, blog popups, certifications links, and contact email integration.",
      tags: ["Next.js", "TypeScript", "Tailwind", "UI/UX"],
      link: "/",
      type: "live",
    },
  ])

  const [certifications, setCertifications] = useState([
    {
      title: "Google Cybersecurity Certificate",
      issuer: "Google",
      skills: "Linux, MySQL, Python, IAM, DLP, Risk Management",
      link: "#",
      date: "2024",
    },
    {
      title: "SOC Analyst Path",
      issuer: "Let's Defend",
      skills: "SIEM, Log Analysis, Incident Response",
      link: "https://app.letsdefend.io",
      date: "Ongoing",
    },
    {
      title: "Oracle Cloud Infrastructure AI",
      issuer: "Oracle",
      skills: "Cloud Security, OCI Foundations",
      link: "#",
      date: "2023",
    },
  ])

  const [simulations, setSimulations] = useState([
    {
      title: "Tata Cybersecurity Analyst",
      company: "Forage",
      description: "IAM strategy assessment and identity management",
      date: "February 2025",
    },
    {
      title: "Accenture Data Analytics",
      company: "Forage",
      description: "Data cleaning, modeling, and visualization",
      date: "October 2024",
    },
    {
      title: "JP Morgan Chase & Co",
      company: "Forage",
      description: "Real-time dashboard development",
      date: "September 2024",
    },
  ])

  const [currentlyLearning, setCurrentlyLearning] = useState([
    { name: "Advanced Threat Hunting", icon: "🔍" },
    { name: "Malware Analysis", icon: "🦠" },
    { name: "Cloud Security (AWS)", icon: "☁️" },
  ])

  useEffect(() => {
    const handleScroll = () => {
      const sections = navItems.map((item) => document.getElementById(item.id))
      const scrollPos = window.scrollY + 100

      sections.forEach((section, index) => {
        if (section) {
          const top = section.offsetTop
          const height = section.offsetHeight
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(navItems[index].id)
          }
        }
      })

      setShowScrollTop(window.scrollY > 400)
    }

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // Blog modal removed
      }
    }

    window.addEventListener("scroll", handleScroll)
    window.addEventListener("keydown", onEsc)
    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("keydown", onEsc)
    }
  }, [])

  useEffect(() => {
    const savedAuth = localStorage.getItem("portfolio_auth")
    if (savedAuth === "true") {
      setIsAuthenticated(true)
    }
  }, [])

  useEffect(() => {
    const updateClock = () => {
      const now = new Date()
      const hours = String(now.getHours()).padStart(2, "0")
      const minutes = String(now.getMinutes()).padStart(2, "0")
      const seconds = String(now.getSeconds()).padStart(2, "0")
      setCurrentTime(`${hours}:${minutes}:${seconds}`)
    }

    updateClock()
    const interval = setInterval(updateClock, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const current = roles[roleIndex % roles.length]
    if (!deleting && typed === current) {
      const pause = setTimeout(() => setDeleting(true), 1100)
      return () => clearTimeout(pause)
    }
    if (deleting && typed === "") {
      setDeleting(false)
      setRoleIndex((i) => (i + 1) % roles.length)
      setSpeed(85)
      return
    }
    const timer = setTimeout(() => {
      if (deleting) {
        setTyped((t) => t.slice(0, -1))
        setSpeed(45)
      } else {
        setTyped(current.slice(0, typed.length + 1))
        setSpeed(85)
      }
    }, speed)
    return () => clearTimeout(timer)
  }, [typed, deleting, roleIndex, speed])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormStatus("sending")

    try {
      const result = await sendEmail(formData)

      if (result.success) {
        setFormStatus("success")
        setFormData({ name: "", email: "", message: "" })
        setTimeout(() => setFormStatus(""), 5000)
      } else {
        setFormStatus("error")
        setTimeout(() => setFormStatus(""), 5000)
      }
    } catch (error) {
      console.error("Error submitting form:", error)
      setFormStatus("error")
      setTimeout(() => setFormStatus(""), 5000)
    }
  }

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
      setMobileMenuOpen(false)
    }
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const heroRef = useRef<HTMLElement | null>(null)
  const [pastHero, setPastHero] = useState(false)

  useEffect(() => {
    if (!heroRef.current) return
    const io = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting), { threshold: 0.35 })
    io.observe(heroRef.current)
    return () => io.disconnect()
  }, [])

  const handleAddProject = () => {
    setEditingIndex(null)
    setFormInputs({ title: "", description: "", link: "", company: "", skills: "", date: "", name: "", icon: "" })
    setShowProjectForm(true)
  }

  const handleEditProject = (index: number) => {
    setEditingIndex(index)
    const project = projects[index]
    setFormInputs({
      title: project.title,
      description: project.description,
      link: project.link,
      company: "",
      skills: "",
      date: "",
      name: "",
      icon: "",
    })
    setShowProjectForm(true)
  }

  const handleDeleteProject = (index: number) => {
    setProjects(projects.filter((_, i) => i !== index))
  }

  const handleSaveProject = () => {
    if (editingIndex !== null) {
      const updated = [...projects]
      updated[editingIndex] = {
        title: formInputs.title,
        description: formInputs.description,
        tags: projects[editingIndex].tags,
        link: formInputs.link,
        type: projects[editingIndex].type,
      }
      setProjects(updated)
    } else {
      setProjects([
        {
          title: formInputs.title,
          description: formInputs.description,
          tags: ["new"],
          link: formInputs.link,
          type: "live" as const,
        },
        ...projects,
      ])
    }
    setShowProjectForm(false)
  }

  const handleAddCert = () => {
    setEditingIndex(null)
    setFormInputs({ title: "", description: "", link: "", company: "", skills: "", date: "", name: "", icon: "" })
    setShowCertForm(true)
  }

  const handleEditCert = (index: number) => {
    setEditingIndex(index)
    const cert = certifications[index]
    setFormInputs({
      title: cert.title,
      description: "",
      link: cert.link,
      company: cert.issuer,
      skills: cert.skills,
      date: cert.date,
      name: "",
      icon: "",
    })
    setShowCertForm(true)
  }

  const handleDeleteCert = (index: number) => {
    setCertifications(certifications.filter((_, i) => i !== index))
  }

  const handleSaveCert = () => {
    if (editingIndex !== null) {
      const updated = [...certifications]
      updated[editingIndex] = {
        title: formInputs.title,
        issuer: formInputs.company,
        skills: formInputs.skills,
        link: formInputs.link,
        date: formInputs.date,
      }
      setCertifications(updated)
    } else {
      setCertifications([
        {
          title: formInputs.title,
          issuer: formInputs.company,
          skills: formInputs.skills,
          link: formInputs.link,
          date: formInputs.date,
        },
        ...certifications,
      ])
    }
    setShowCertForm(false)
  }

  const handleAddSim = () => {
    setEditingIndex(null)
    setFormInputs({ title: "", description: "", link: "", company: "", skills: "", date: "", name: "", icon: "" })
    setShowSimForm(true)
  }

  const handleEditSim = (index: number) => {
    setEditingIndex(index)
    const sim = simulations[index]
    setFormInputs({
      title: sim.title,
      description: sim.description,
      link: "",
      company: sim.company,
      skills: "",
      date: sim.date,
      name: "",
      icon: "",
    })
    setShowSimForm(true)
  }

  const handleDeleteSim = (index: number) => {
    setSimulations(simulations.filter((_, i) => i !== index))
  }

  const handleSaveSim = () => {
    if (editingIndex !== null) {
      const updated = [...simulations]
      updated[editingIndex] = {
        title: formInputs.title,
        company: formInputs.company,
        description: formInputs.description,
        date: formInputs.date,
      }
      setSimulations(updated)
    } else {
      setSimulations([
        {
          title: formInputs.title,
          company: formInputs.company,
          description: formInputs.description,
          date: formInputs.date,
        },
        ...simulations,
      ])
    }
    setShowSimForm(false)
  }

  const handleAddLearning = () => {
    setEditingIndex(null)
    setFormInputs({ title: "", description: "", link: "", company: "", skills: "", date: "", name: "", icon: "" })
    setShowLearningForm(true)
  }

  const handleEditLearning = (index: number) => {
    setEditingIndex(index)
    const item = currentlyLearning[index]
    setFormInputs({
      title: "",
      description: "",
      link: "",
      company: "",
      skills: "",
      date: "",
      name: item.name,
      icon: item.icon,
    })
    setShowLearningForm(true)
  }

  const handleDeleteLearning = (index: number) => {
    setCurrentlyLearning(currentlyLearning.filter((_, i) => i !== index))
  }

  const handleSaveLearning = () => {
    if (editingIndex !== null) {
      const updated = [...currentlyLearning]
      updated[editingIndex] = {
        name: formInputs.name,
        icon: formInputs.icon,
      }
      setCurrentlyLearning(updated)
    } else {
      setCurrentlyLearning([
        {
          name: formInputs.name,
          icon: formInputs.icon,
        },
        ...currentlyLearning,
      ])
    }
    setShowLearningForm(false)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch("/api/admin/verify-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: loginInput.password }),
      })

      if (response.ok) {
        setIsAuthenticated(true)
        localStorage.setItem("portfolio_auth", "true")
        setShowLoginModal(false)
        setLoginInput({ password: "" })
      } else {
        alert("Incorrect password")
      }
    } catch (error) {
      console.error("Login error:", error)
      alert("Login failed. Please try again.")
    }
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    localStorage.removeItem("portfolio_auth")
  }

  // Added edit button for About section
  const handleEditAbout = () => {
    setShowAboutForm(true)
  }

  const handleSaveAbout = () => {
    setShowAboutForm(false)
  }

  const handleSaveSkills = () => {
    // Skills update handler
    setSkillsToEdit(skills) // Reset to original skills if not saving (or implement actual save logic)
    setShowSkillsForm(false)
  }

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-hidden">
      <header className="fixed top-0 left-0 right-0 bg-surface/95 backdrop-blur-lg shadow-lg sm:border-b border-border z-50">
        <nav className="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex justify-center items-center relative">
            {pastHero ? (
              <button
                onClick={() => scrollToSection("home")}
                className="absolute left-0 text-xl sm:text-2xl font-bold transition-all duration-300 flex items-center gap-2 hover:scale-110 group"
                aria-label="Go to Home"
              >
                <Shield className="w-8 h-8 sm:w-6 sm:h-6 text-destructive shield-glow-header group-hover:rotate-12 transition-transform duration-300" />
              </button>
            ) : (
              <span aria-hidden className="absolute left-0 w-8 h-8" />
            )}

            <div className="md:hidden flex items-center gap-2 text-sm font-mono text-primary">
              <Clock className="w-4 h-4" />
              <span className="tracking-wider">{currentTime}</span>
            </div>

            <ul className="hidden md:flex gap-1 bg-surface-elevated rounded-full px-2 py-2 shadow-lg">
              {navItems.map((item, index) => (
                <li key={item.id} className="animate-navSlideIn" style={{ animationDelay: `${index * 0.05}s` }}>
                  <button
                    onClick={() => scrollToSection(item.id)}
                    className={`relative px-3 lg:px-4 py-2 rounded-full transition-all duration-300 font-medium text-sm lg:text-base group overflow-hidden ${
                      activeSection === item.id
                        ? "bg-primary text-primary-foreground shadow-lg scale-105"
                        : "text-muted-foreground hover:text-foreground hover:bg-surface hover:scale-105"
                    }`}
                  >
                    <span className="relative z-10">{item.label}</span>
                    <span
                      className={`absolute bottom-1 left-1/2 -translate-x-1/2 h-0.5 bg-primary transition-all duration-300 ${
                        activeSection === item.id ? "w-3/4" : "w-0 group-hover:w-3/4"
                      }`}
                    />
                    <span className="absolute inset-0 rounded-full bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl" />
                  </button>
                </li>
              ))}
            </ul>

            <button
              onClick={() => {
                if (isAuthenticated) {
                  handleLogout()
                } else {
                  setShowLoginModal(true)
                }
              }}
              className="hidden sm:block absolute right-0 p-2 rounded-full transition-all duration-300 hover:scale-110"
              title={isAuthenticated ? "Logout" : "Admin Login"}
              style={{
                backgroundColor: isAuthenticated ? "#dc2626" : "transparent",
                color: isAuthenticated ? "white" : "#ff6b35",
              }}
            >
              <Lock size={24} />
            </button>

            <button
              className="md:hidden absolute right-0 text-foreground hover:text-primary transition-all duration-300 hover:scale-110 hover:rotate-90"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {mobileMenuOpen && (
            <ul className="md:hidden mt-4 flex flex-col gap-2 pb-4 animate-fadeIn bg-surface-elevated rounded-2xl p-4">
              {navItems.map((item, index) => (
                <li key={item.id} className="animate-navSlideIn" style={{ animationDelay: `${index * 0.05}s` }}>
                  <button
                    onClick={() => scrollToSection(item.id)}
                    className={`w-full text-left px-5 py-4 rounded-xl transition-all duration-300 font-semibold text-base ${
                      activeSection === item.id
                        ? "bg-primary text-primary-foreground shadow-lg"
                        : "text-muted-foreground hover:text-foreground hover:bg-surface"
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              ))}

              <li className="pt-2 border-t border-border mt-2">
                <button
                  onClick={() => {
                    if (isAuthenticated) {
                      handleLogout()
                    } else {
                      setShowLoginModal(true)
                    }
                    setMobileMenuOpen(false)
                  }}
                  className="w-full flex items-center gap-2 px-5 py-4 rounded-xl transition-all duration-300 font-semibold text-base hover:bg-surface"
                  style={{
                    backgroundColor: isAuthenticated ? "#dc2626" : "transparent",
                    color: isAuthenticated ? "white" : "#ff6b35",
                  }}
                >
                  <Lock size={18} />
                  {isAuthenticated ? "Logout" : "Admin Login"}
                </button>
              </li>
            </ul>
          )}
        </nav>
      </header>

      <main className="relative">
        <section id="home" ref={heroRef} className="min-h-screen flex items-center justify-center pt-20 px-4 sm:px-6">
          <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 items-start md:items-center gap-6 sm:gap-8 animate-fadeInUp">
            {/* Hero shield */}
            <div
              className={`order-first md:order-2 justify-self-center md:justify-self-end transition-all duration-500 will-change-transform ${
                pastHero ? "opacity-0 scale-75 -translate-y-6 pointer-events-none" : "opacity-100 scale-100"
              }`}
            >
              <div className="relative inline-block md:ml-4">
                <Shield className="text-destructive shield-glow-red w-40 h-40 sm:w-48 sm:h-48 md:w-80 md:h-80 lg:w-96 lg:h-96" />
              </div>
            </div>
            {/* Greeting/content */}
            <div className="order-last md:order-1 text-center md:text-left">
              <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold mb-4 sm:mb-6 text-balance leading-tight">
                Hi, I'm <span className="text-primary">Mohammed Ahmed</span>
              </h1>
              <p className="text-xl sm:text-2xl md:text-3xl text-accent mb-4 sm:mb-6 font-light">
                <span className="font-mono">{typed}</span>
                <span className="type-caret" />
              </p>
              <p className="text-base sm:text-lg text-muted-foreground max-w-2xl md:max-w-none mx-auto md:mx-0 mb-6 sm:mb-8 leading-relaxed text-pretty px-4 md:px-0">
                Safeguarding data and defending systems. I monitor, investigate, and respond to keep organizations
                secure.
              </p>
              <div className="flex justify-center md:justify-start gap-3 sm:gap-4 flex-wrap px-4 md:px-0">
                <a
                  href="https://github.com/dude02"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-primary text-primary-foreground rounded-full hover:bg-primary-hover hover:scale-110 transition-all duration-300 font-semibold shadow-lg text-sm sm:text-base"
                >
                  <Github size={18} />
                  GitHub
                </a>
                <a
                  href="https://www.linkedin.com/in/mohammad-ahmed-586425295/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-surface-elevated border border-border text-foreground rounded-full hover:border-primary hover:scale-105 transition-all duration-300 font-semibold text-sm sm:text-base"
                >
                  <Linkedin size={18} />
                  LinkedIn
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="py-12 sm:py-20 px-4 sm:px-6 bg-surface/50">
          <div className="container mx-auto max-w-4xl">
            <div className="bg-surface-elevated rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 border border-border hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 animate-fadeInUp">
              <div className="flex flex-col items-center mb-6 sm:mb-8">
                <div className="flex items-center gap-2 sm:gap-3">
                  <span aria-hidden className="text-3xl sm:text-4xl">
                    👤
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-bold text-foreground">About Me</h2>
                  {isAuthenticated && (
                    <button
                      onClick={handleEditAbout}
                      className="ml-2 px-3 py-1 bg-accent/20 text-accent rounded-full text-sm font-semibold hover:bg-accent/30 transition-all"
                    >
                      Edit
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-4 text-muted-foreground leading-relaxed text-base sm:text-lg">
                {aboutText.split("\n\n").map((paragraph, idx) => (
                  <p key={idx} className="hover:text-foreground transition-colors">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="currently" className="py-12 sm:py-20 px-4 sm:px-6">
          <div className="container mx-auto max-w-4xl">
            <div className="text-center mb-8 sm:mb-12">
              <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-surface-elevated border border-border rounded-full mb-3 sm:mb-4 text-xs sm:text-sm text-muted-foreground">
                <Coffee className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
                Always learning, always growing
              </div>
              <div className="flex justify-center gap-3">
                <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-4">
                  What I'm Currently Exploring
                </h2>
                {isAuthenticated && (
                  <button
                    onClick={handleAddLearning}
                    className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-primary text-primary-foreground rounded-full hover:bg-primary-hover text-sm sm:text-base font-semibold h-fit"
                  >
                    <Plus size={18} />
                  </button>
                )}
              </div>
              <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto text-pretty px-4">
                Continuous learning is at the heart of cybersecurity. Here's what I'm diving into right now.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {currentlyLearning.map((item, index) => (
                <div
                  key={index}
                  className="bg-surface-elevated rounded-xl sm:rounded-2xl p-5 sm:p-6 border border-border hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-2 transition-all duration-300 text-center group"
                >
                  <div className="text-4xl sm:text-5xl mb-3 sm:mb-4">{item.icon}</div>
                  <h3 className="text-base sm:text-lg font-semibold text-foreground mb-3">{item.name}</h3>
                  {isAuthenticated && (
                    <div className="flex gap-1 justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEditLearning(index)}
                        className="px-2 py-1 bg-accent/20 text-accent rounded text-xs font-semibold hover:bg-accent/30"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteLearning(index)}
                        className="px-2 py-1 bg-red-500/20 text-red-500 rounded text-xs font-semibold hover:bg-red-500/30"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="skills" className="py-12 sm:py-20 px-4 sm:px-6 bg-surface/50">
          <div className="container mx-auto max-w-6xl">
            <div className="flex justify-center gap-3 mb-3">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground px-4">Technical Arsenal</h2>
              {isAuthenticated && (
                <button
                  onClick={() => setShowSkillsForm(true)}
                  className="flex items-center gap-2 px-3 py-1 bg-accent/20 text-accent rounded-full text-sm font-semibold hover:bg-accent/30"
                >
                  Edit
                </button>
              )}
            </div>
            <p className="text-center text-sm sm:text-base text-muted-foreground mb-8 sm:mb-12 max-w-2xl mx-auto text-pretty px-4">
              A comprehensive toolkit for modern cybersecurity challenges
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {skillsToEdit.map((skill, index) => {
                const IconComponent = skill.icon
                return (
                  <div
                    key={index}
                    className="bg-surface-elevated rounded-xl sm:rounded-2xl p-5 sm:p-6 border border-border hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-2 transition-all duration-300"
                  >
                    <IconComponent className="w-10 h-10 sm:w-12 sm:h-12 text-primary mb-3 sm:mb-4" />
                    <h3 className="text-lg sm:text-xl font-semibold mb-2 text-foreground">{skill.name}</h3>
                    <p className="text-sm sm:text-base text-muted-foreground">{skill.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section id="projects" className="py-12 sm:py-20 px-4 sm:px-6">
          <div className="container mx-auto max-w-6xl">
            <div className="flex items-center justify-center gap-3 mb-8">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground px-4">Featured Projects</h2>
              {isAuthenticated && (
                <button
                  onClick={handleAddProject}
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-primary text-primary-foreground rounded-full hover:bg-primary-hover hover:scale-110 transition-all duration-300 text-sm sm:text-base font-semibold"
                  title="Add a new project"
                >
                  <Plus size={18} />
                  <span className="hidden sm:inline">Add</span>
                </button>
              )}
            </div>

            <p className="text-center text-sm sm:text-base text-muted-foreground mb-8 sm:mb-12 max-w-2xl mx-auto text-pretty px-4">
              Real-world applications of cybersecurity principles and development skills
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
              {projects.map((project, index) => (
                <div
                  key={index}
                  className="bg-surface-elevated rounded-xl sm:rounded-2xl overflow-hidden border border-border hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-2 transition-all duration-300 animate-fadeInUp group"
                >
                  <div className="p-6 sm:p-8">
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <h3 className="text-xl sm:text-2xl font-semibold text-primary mb-3 sm:mb-4 hover:text-primary-hover transition-colors flex-1">
                        {project.title}
                      </h3>
                      {/* Show edit/delete buttons only when authenticated */}
                      {isAuthenticated && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleEditProject(index)}
                            className="px-2 py-1 bg-accent/20 text-accent rounded text-xs font-semibold hover:bg-accent/30"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProject(index)}
                            className="px-2 py-1 bg-red-500/20 text-red-500 rounded text-xs font-semibold hover:bg-red-500/30"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-sm sm:text-base text-muted-foreground mb-4 sm:mb-6 leading-relaxed">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4 sm:mb-6">
                      {project.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="px-2.5 sm:px-3 py-1 bg-surface border border-border rounded-full text-xs sm:text-sm text-foreground hover:border-primary/50 hover:scale-105 transition-all duration-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-primary text-primary-foreground rounded-full hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/50 hover:scale-105 transition-all duration-300 font-semibold text-sm sm:text-base"
                    >
                      <ExternalLink size={18} />
                      View Project
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="certifications" className="py-12 sm:py-20 px-4 sm:px-6 bg-surface/50">
          <div className="container mx-auto max-w-6xl">
            <div className="flex justify-center gap-3 mb-3">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground px-4">Certifications & Training</h2>
              {isAuthenticated && (
                <button
                  onClick={handleAddCert}
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-primary text-primary-foreground rounded-full hover:bg-primary-hover hover:scale-110 transition-all duration-300 text-sm font-semibold"
                >
                  <Plus size={18} />
                </button>
              )}
            </div>
            <p className="text-center text-sm sm:text-base text-muted-foreground mb-8 sm:mb-12 max-w-2xl mx-auto text-pretty px-4">
              Continuous professional development and hands-on learning experiences
            </p>

            <div className="mb-8 sm:mb-12">
              <h3 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6 text-primary px-2">
                Professional Certifications
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {certifications.map((cert, index) => {
                  const isLink = cert.link && cert.link !== "#"
                  return (
                    <div
                      key={index}
                      className="bg-surface-elevated rounded-xl sm:rounded-2xl p-5 sm:p-6 border border-border hover:border-primary/50 transition-all duration-300 group"
                    >
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <div className="flex-1">
                          <Award className="w-8 h-8 sm:w-10 sm:h-10 text-primary mb-3 sm:mb-4" />
                          <h4 className="text-base sm:text-lg font-semibold mb-2 text-foreground">{cert.title}</h4>
                        </div>
                        {isAuthenticated && (
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleEditCert(index)}
                              className="px-2 py-1 bg-accent/20 text-accent rounded text-xs font-semibold hover:bg-accent/30"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteCert(index)}
                              className="px-2 py-1 bg-red-500/20 text-red-500 rounded text-xs font-semibold hover:bg-red-500/30"
                            >
                              Del
                            </button>
                          </div>
                        )}
                      </div>
                      <p className="text-muted-foreground text-xs sm:text-sm mb-2">
                        {cert.issuer} • {cert.date}
                      </p>
                      <p className="text-muted-foreground text-xs sm:text-sm mb-2">{cert.skills}</p>
                      {isLink && (
                        <a
                          href={cert.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:text-primary-hover text-xs sm:text-sm inline-flex items-center gap-1 hover:underline transition-all"
                        >
                          View Credential <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            <div>
              <div className="flex justify-center gap-3 mb-4">
                <h3 className="text-xl sm:text-2xl font-semibold text-primary px-2">Job Simulations</h3>
                {isAuthenticated && (
                  <button
                    onClick={handleAddSim}
                    className="flex items-center gap-2 px-3 py-1 bg-primary text-primary-foreground rounded-full hover:bg-primary-hover text-sm font-semibold"
                  >
                    <Plus size={16} />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {simulations.map((sim, index) => (
                  <div
                    key={index}
                    className="bg-surface-elevated rounded-xl sm:rounded-2xl p-5 sm:p-6 border border-border hover:border-primary/50 transition-all duration-300 group"
                  >
                    <div className="flex justify-between gap-2 mb-2">
                      <div className="flex-1">
                        <h4 className="text-base sm:text-lg font-semibold mb-2 text-foreground">{sim.title}</h4>
                      </div>
                      {isAuthenticated && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleEditSim(index)}
                            className="px-2 py-1 bg-accent/20 text-accent rounded text-xs font-semibold hover:bg-accent/30"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteSim(index)}
                            className="px-2 py-1 bg-red-500/20 text-red-500 rounded text-xs font-semibold hover:bg-red-500/30"
                          >
                            Del
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-muted-foreground text-xs sm:text-sm mb-2">{sim.company}</p>
                    <p className="text-muted-foreground text-xs sm:text-sm mb-2">{sim.description}</p>
                    <p className="text-primary text-xs">{sim.date}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="contact" className="py-12 sm:py-20 px-4 sm:px-6 bg-surface/50">
          <div className="container mx-auto max-w-4xl">
            <div className="text-center mb-8 sm:mb-12">
              <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 bg-surface-elevated border border-border rounded-full mb-3 sm:mb-4 text-xs sm:text-sm text-muted-foreground">
                <Mail className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
                Let's connect
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-4">Get In Touch</h2>
              <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto text-pretty px-4">
                Ready to discuss cybersecurity opportunities or collaborate on security projects? I'd love to hear from
                you! Drop me a message and let's secure the digital world together.
              </p>
            </div>

            <div className="bg-surface-elevated rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-border hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500">
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm sm:text-base text-foreground mb-2 font-medium">
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base bg-surface border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-foreground transition-all hover:border-primary/50"
                    placeholder="Your name"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm sm:text-base text-foreground mb-2 font-medium">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base bg-surface border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-foreground transition-all hover:border-primary/50"
                    placeholder="your.email@example.com"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm sm:text-base text-foreground mb-2 font-medium">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={5}
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base bg-surface border border-border rounded-xl focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none text-foreground transition-all hover:border-primary/50"
                    placeholder="Your message..."
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={formStatus === "sending"}
                  className="w-full py-2.5 sm:py-3 text-sm sm:text-base bg-primary text-primary-foreground rounded-full font-semibold hover:bg-primary-hover hover:shadow-lg hover:shadow-primary/50 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {formStatus === "sending"
                    ? "Sending..."
                    : formStatus === "success"
                      ? "Message Sent! ✓"
                      : formStatus === "error"
                        ? "Failed to Send ✗"
                        : "Send Message"}
                </button>
                {formStatus === "success" && (
                  <p className="text-accent text-center text-xs sm:text-sm animate-fadeIn">
                    Thank you! I'll get back to you soon.
                  </p>
                )}
                {formStatus === "error" && (
                  <p className="text-red-500 text-center text-xs sm:text-sm animate-fadeIn">
                    Oops! Something went wrong. Please try again or email me directly.
                  </p>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-6 sm:py-8 px-4 sm:px-6 border-t border-border bg-surface/80">
        <div className="container mx-auto text-center">
          <div className="flex justify-center gap-4 sm:gap-6 mb-3 sm:mb-4">
            <a
              href="https://github.com/dude02"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary hover:scale-125 transition-all duration-300"
              aria-label="GitHub"
            >
              <Github size={20} className="sm:w-6 sm:h-6" />
            </a>
            <a
              href="https://www.linkedin.com/in/mohammad-ahmed-586425295/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-all duration-300 hover:scale-125 hover:rotate-90"
              aria-label="LinkedIn"
            >
              <Linkedin size={20} className="sm:w-6 sm:h-6" />
            </a>
          </div>
          <p className="text-muted-foreground text-xs sm:text-sm">
            © 2025 Mohammed Ahmed. Crafted with care and coffee
          </p>
        </div>
      </footer>

      {/* Scroll to top button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 p-3 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary-hover hover:scale-110 transition-all duration-300 z-40 animate-fadeIn"
          aria-label="Scroll to top"
        >
          <ChevronRight className="rotate-[-90deg]" size={20} />
        </button>
      )}

      {/* Add project form modal */}
      {showProjectForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-elevated border border-border rounded-2xl p-6 max-w-2xl w-full">
            <h3 className="text-2xl font-bold mb-4 text-foreground">
              {editingIndex !== null ? "Edit Project" : "Add New Project"}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Project Title</label>
                <input
                  type="text"
                  value={formInputs.title}
                  onChange={(e) => setFormInputs({ ...formInputs, title: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="Project title"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Description</label>
                <textarea
                  value={formInputs.description}
                  onChange={(e) => setFormInputs({ ...formInputs, description: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground resize-none"
                  rows={3}
                  placeholder="Project description"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">GitHub/Link URL</label>
                <input
                  type="text"
                  value={formInputs.link}
                  onChange={(e) => setFormInputs({ ...formInputs, link: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="https://github.com/..."
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSaveProject}
                  className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover transition-all font-semibold"
                >
                  Save
                </button>
                <button
                  onClick={() => setShowProjectForm(false)}
                  className="flex-1 px-4 py-2 bg-surface border border-border rounded-lg hover:border-primary transition-all font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add modals for certifications, simulations, and learning */}
      {showCertForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-elevated border border-border rounded-2xl p-6 max-w-2xl w-full">
            <h3 className="text-2xl font-bold mb-4 text-foreground">
              {editingIndex !== null ? "Edit Certification" : "Add Certification"}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Certification Title</label>
                <input
                  type="text"
                  value={formInputs.title}
                  onChange={(e) => setFormInputs({ ...formInputs, title: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="Certification title"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Issuer</label>
                <input
                  type="text"
                  value={formInputs.company}
                  onChange={(e) => setFormInputs({ ...formInputs, company: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="Company or organization"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Skills</label>
                <input
                  type="text"
                  value={formInputs.skills}
                  onChange={(e) => setFormInputs({ ...formInputs, skills: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="Skills acquired"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Date</label>
                <input
                  type="text"
                  value={formInputs.date}
                  onChange={(e) => setFormInputs({ ...formInputs, date: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="Date or timeframe"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Link (optional)</label>
                <input
                  type="text"
                  value={formInputs.link}
                  onChange={(e) => setFormInputs({ ...formInputs, link: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="https://..."
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSaveCert}
                  className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover transition-all font-semibold"
                >
                  Save
                </button>
                <button
                  onClick={() => setShowCertForm(false)}
                  className="flex-1 px-4 py-2 bg-surface border border-border rounded-lg hover:border-primary transition-all font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSimForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-elevated border border-border rounded-2xl p-6 max-w-2xl w-full">
            <h3 className="text-2xl font-bold mb-4 text-foreground">
              {editingIndex !== null ? "Edit Job Simulation" : "Add Job Simulation"}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Title</label>
                <input
                  type="text"
                  value={formInputs.title}
                  onChange={(e) => setFormInputs({ ...formInputs, title: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="Job simulation title"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Company</label>
                <input
                  type="text"
                  value={formInputs.company}
                  onChange={(e) => setFormInputs({ ...formInputs, company: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="Company name"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Description</label>
                <textarea
                  value={formInputs.description}
                  onChange={(e) => setFormInputs({ ...formInputs, description: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground resize-none"
                  rows={2}
                  placeholder="What did you do?"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Date</label>
                <input
                  type="text"
                  value={formInputs.date}
                  onChange={(e) => setFormInputs({ ...formInputs, date: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="Date or timeframe"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Certificate URL (optional)</label>
                <input
                  type="text"
                  value={formInputs.link}
                  onChange={(e) => setFormInputs({ ...formInputs, link: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="https://certificate-link.com"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSaveSim}
                  className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover transition-all font-semibold"
                >
                  Save
                </button>
                <button
                  onClick={() => setShowSimForm(false)}
                  className="flex-1 px-4 py-2 bg-surface border border-border rounded-lg hover:border-primary transition-all font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLearningForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-elevated border border-border rounded-2xl p-6 max-w-2xl w-full">
            <h3 className="text-2xl font-bold mb-4 text-foreground">
              {editingIndex !== null ? "Edit Learning Item" : "Add Learning Item"}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Topic Name</label>
                <input
                  type="text"
                  value={formInputs.name}
                  onChange={(e) => setFormInputs({ ...formInputs, name: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="What are you learning?"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Icon/Emoji</label>
                <input
                  type="text"
                  value={formInputs.icon}
                  onChange={(e) => setFormInputs({ ...formInputs, icon: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="🔍"
                  maxLength={2}
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSaveLearning}
                  className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover transition-all font-semibold"
                >
                  Save
                </button>
                <button
                  onClick={() => setShowLearningForm(false)}
                  className="flex-1 px-4 py-2 bg-surface border border-border rounded-lg hover:border-primary transition-all font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* About Me Edit Form */}
      {showAboutForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-elevated border border-border rounded-2xl p-6 max-w-2xl w-full">
            <h3 className="text-2xl font-bold mb-4 text-foreground">Edit About Me</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">About Text</label>
                <textarea
                  value={aboutText}
                  onChange={(e) => setAboutText(e.target.value)}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground resize-none"
                  rows={6}
                  placeholder="Write your about me text"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSaveAbout}
                  className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover transition-all font-semibold"
                >
                  Save
                </button>
                <button
                  onClick={() => setShowAboutForm(false)}
                  className="flex-1 px-4 py-2 bg-surface border border-border rounded-lg hover:border-primary transition-all font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSkillsForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-elevated border border-border rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <h3 className="text-2xl font-bold mb-4 text-foreground">Edit Technical Arsenal</h3>
            <div className="space-y-4">
              {skillsToEdit.map((skill, index) => (
                <div key={index} className="border border-border rounded-lg p-4 bg-surface">
                  <div className="mb-3">
                    <label className="block text-sm font-semibold mb-2 text-foreground">Skill Name</label>
                    <input
                      type="text"
                      value={skill.name}
                      onChange={(e) => {
                        const updated = [...skillsToEdit]
                        updated[index].name = e.target.value
                        setSkillsToEdit(updated)
                      }}
                      className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2 text-foreground">Description</label>
                    <input
                      type="text"
                      value={skill.desc}
                      onChange={(e) => {
                        const updated = [...skillsToEdit]
                        updated[index].desc = e.target.value
                        setSkillsToEdit(updated)
                      }}
                      className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                    />
                  </div>
                </div>
              ))}
              <div className="flex gap-2 pt-4">
                <button
                  onClick={handleSaveSkills}
                  className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover transition-all font-semibold"
                >
                  Save
                </button>
                <button
                  onClick={() => setShowSkillsForm(false)}
                  className="flex-1 px-4 py-2 bg-surface border border-border rounded-lg hover:border-primary transition-all font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add login modal before closing div */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-surface-elevated border border-border rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-2xl font-bold mb-4 text-foreground">Admin Login</h3>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2 text-foreground">Password</label>
                <input
                  type="password"
                  value={loginInput.password}
                  onChange={(e) => setLoginInput({ password: e.target.value })}
                  className="w-full px-4 py-2 bg-surface border border-border rounded-lg focus:outline-none focus:border-primary text-foreground"
                  placeholder="Enter admin password"
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary-hover transition-all font-semibold"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowLoginModal(false)
                    setLoginInput({ password: "" })
                  }}
                  className="flex-1 px-4 py-2 bg-surface border border-border rounded-lg hover:border-primary transition-all font-semibold"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
