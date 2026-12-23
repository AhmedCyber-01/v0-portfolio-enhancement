export const GITHUB = "https://github.com/AhmedCyber-01"
export const LINKEDIN = "https://linkedin.com/in/mohammad-ahmed-586425295"
export const EMAIL = "mdahmed.0104@gmail.com"

export const labs = [
  {
    name: "Network Detection Lab",
    text: "I scanned my own server from Kali and port 9200 answered with no login. I had turned that login off myself during setup. It only listens on localhost now.",
    image: "net",
    alt: "nmap scan of my server before the fix",
    link: `${GITHUB}/Network-Detection-Lab-Zeek-OpenSearch`,
  },
  {
    name: "Cloud and Kubernetes Lab",
    text: "I rebuilt one container image and its known vulnerabilities went from 94 to 4. CloudTrail also caught me using the root account.",
    image: "cloud",
    alt: "Trivy scan totals before and after the rebuild",
    link: `${GITHUB}/Cloud-Security-Lab-on-AWS`,
  },
  {
    name: "Windows IAM Lab",
    text: "A Windows domain with nine access groups. Testing them turned up one leftover permission I had missed.",
    image: "iam",
    alt: "An HR user being denied access to the Finance share",
    link: `${GITHUB}/Enterprise-Windows-Security-IAM-Lab`,
  },
]

export const more = [
  {
    name: "Splunk Labs",
    text: "Six sets of sample logs. In the last one, an outside IP failed 20 logins as administrator and got in about half an hour later.",
    link: `${GITHUB}/The-Splunk-Project`,
  },
  {
    name: "LetsDefend SOC practice",
    text: "I picked up alerts from a simulated queue, checked the logs behind them, and wrote up what happened.",
    link: "https://app.letsdefend.io/my-rewards/detail/816c8e0d-08cc-48f8-8c74-03bf2f468080",
  },
  {
    name: "College chatbot",
    text: "It answers questions from students and visitors on my college website. Built with React and the OpenAI API.",
    link: "https://nnrg-chatbot-hz2g.vercel.app/",
  },
]

export const certifications = [
  ["TryHackMe SOC Level 1", ""],
  ["TryHackMe Advent of Cyber", "2025"],
  ["LetsDefend SOC Analyst path", ""],
  ["Google Cybersecurity Certificate", "2024"],
  ["Oracle Cloud Infrastructure AI", "2023"],
]

export const jobs = [
  {
    role: "SOC Analyst Intern",
    place: "Full Stack Academy, Hyderabad",
    when: "Sep 2025 to Mar 2026",
    points: [
      "I investigated alerts for phishing, malware, brute force, privilege escalation and suspicious logins in Microsoft Sentinel and Defender XDR.",
      "I read Windows, Linux, firewall and IDS/IPS logs to work out what had happened.",
      "I wrote up what I found, what was fixed and what needed escalating, and followed each incident until it was closed.",
    ],
  },
  {
    role: "Web Security Researcher",
    place: "Independent",
    when: "June 2025 to now",
    points: [
      "I look for vulnerabilities in HackerOne bug bounty programs and report them through responsible disclosure.",
      "I practise SQL injection, XSS, CSRF, SSRF and authentication flaws in the PortSwigger Web Security Academy labs.",
    ],
  },
]

export const learning = ["TryHackMe SAL1", "Threat hunting", "Malware analysis", "Cloud security on AWS"]

export const skills = [
  ["SIEM", "Microsoft Sentinel, Defender XDR, Splunk, OpenSearch"],
  ["Network", "Zeek, IDS/IPS, nmap, TCP/IP, DNS, HTTP, SSH"],
  ["Web", "Vulnerability testing, PortSwigger labs, HackerOne"],
  ["Cloud", "AWS (EC2, IAM, CloudTrail), Kubernetes, Docker, Trivy, Falco"],
  ["Identity", "Active Directory groups and permissions"],
  ["Systems", "Windows, Linux"],
  ["Code", "Python, Bash, PowerShell"],
]
