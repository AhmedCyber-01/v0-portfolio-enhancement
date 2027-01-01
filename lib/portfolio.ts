export const GITHUB = "https://github.com/AhmedCyber-01"
export const LINKEDIN = "https://www.linkedin.com/in/animsparrow"
export const EMAIL = "mdahmed.0104@gmail.com"
export const RESUME = "/Ahmed_Mohammed_Resume.pdf"

// The detection work. Beacon-Tower comes right after these, with its own full screen.
export const projects = [
  {
    name: "The Splunk Project",
    text: "Six labs on sample logs. In the last one, three outside IPs attacked six accounts, and one of them ended up using a new Domain Admin on five machines.",
    image: "splunk",
    alt: "My SSH dashboard in Splunk",
    link: `${GITHUB}/The-Splunk-Project`,
  },
  {
    name: "Network Detection Lab",
    text: "I attacked my own Zeek and OpenSearch setup from Kali, then caught the port scan, SSH brute force and fake DNS tunneling in the logs.",
    image: "net",
    alt: "nmap scan of my server before the fix",
    link: `${GITHUB}/Network-Detection-Lab-Zeek-OpenSearch`,
  },
  {
    name: "Identity Hygiene Monitor",
    text: "A Python tool that checks AD, Entra ID, Okta and Duo exports for risky accounts and sign-ins. On a made-up company, tuning cut the false alerts from 20 to 1. It still misses one slow password spray.",
    image: "identity",
    alt: "Alert counts before and after tuning",
    link: `${GITHUB}/Identity-Hygiene-Monitor`,
  },
]

// Everything that isn't SOC work, as a short list.
export const otherProjects = [
  {
    name: "Cloud Security Lab on AWS",
    text: "I ran a small Kubernetes cluster on AWS and scanned what was on it. Rebuilding one container image took its known vulnerabilities from 94 to 4. CloudTrail also caught me using the root account.",
    link: `${GITHUB}/Cloud-Security-Lab-on-AWS`,
  },
  {
    name: "Enterprise Windows IAM Lab",
    text: "A Windows domain with nine access groups. Testing them turned up one leftover permission I had missed.",
    link: `${GITHUB}/Enterprise-Windows-Security-IAM-Lab`,
  },
  {
    name: "Packet Analysis Lab",
    text: "I broke an HTTPS connection in five ways and found each cause in Wireshark. A refused connection gets an instant reset, while a firewall drop gets no answer at all.",
    link: `${GITHUB}/Packet-Analysis-Lab`,
  },
  {
    name: "WAF and Reverse Proxy Lab",
    text: "I put a web application firewall in front of two small app servers. It blocked my SQL injection, but also a harmless help article, so I wrote a small exception for that one field on that one page.",
    link: `${GITHUB}/WAF-Reverse-Proxy-Lab`,
  },
  {
    name: "Certificate and Key Inventory",
    text: "A Python tool that lists certificates, SSH keys, cloud keys and weak encryption, and says what to fix first. On my practice company, replacing the bad certificates and SSH keys took it from 26 findings to 13.",
    link: `${GITHUB}/Certificate-Key-Inventory`,
  },
  {
    name: "MarketingAICopy",
    text: "Writes short marketing copy in the tone you pick. The original app had stopped working, so I moved it to a free AI model and redesigned it.",
    link: `${GITHUB}/MarketingAICopy`,
  },
]

// Cases I can show in full. They come from a SOC simulator and sample logs, and the page says so.
export const cases = [
  {
    name: "Brute force to Domain Admin",
    source: "Splunk, sample Windows logs",
    fired: "My search for more than 10 failed logons from one IP in 10 minutes found a match.",
    checked:
      "I followed every account the attacking IPs touched. Three had let them in, and a brand-new Domain Admin was being used from one of those IPs on five machines.",
    decided: "Escalate. Disable the new account, reset the three others and isolate the five machines.",
    link: "/brute-force-incident-report.pdf",
    label: "Read the incident report",
  },
  {
    name: "Phishing email with a malicious zip",
    source: "LetsDefend simulator, SOC282",
    fired: "A free coffee voucher from a misspelled domain was let into a user's mailbox.",
    checked:
      "Hybrid Analysis scored the zip 100 out of 100 for malicious. The browser history showed the user had downloaded it. I found no proof it was run.",
    decided: "True positive. I deleted the email and contained the machine.",
    link: `${GITHUB}/LetsDefend/blob/main/SOC282-Phishing%20Alert/SOC282-Phishing%20Alert.md`,
    label: "Read the write-up",
  },
  {
    name: "Someone asking for /etc/passwd",
    source: "LetsDefend simulator, SOC170",
    fired: "A web request tried to read a Linux system file.",
    checked: "It came from an outside IP with a bad reputation. The server's reply was empty, so nothing leaked.",
    decided: "A real attack that failed. I closed it without sending it to Tier 2.",
    link: `${GITHUB}/LetsDefend/blob/main/old/SOC170.pdf`,
    label: "Read the write-up",
  },
]

export const certifications = [
  ["TryHackMe SOC Level 1", ""],
  ["TryHackMe Advent of Cyber", "2025, 2026"],
  ["LetsDefend SOC Analyst path", ""],
  ["Google Cybersecurity Certificate", "2024"],
]

export const jobs = [
  {
    role: "SOC Analyst Intern",
    place: "Full Stack Academy, Hyderabad",
    when: "Oct 2025 to Mar 2026",
    points: [
      "I triaged training alerts for sign-ins, brute force, phishing and malware in Microsoft Sentinel and Defender XDR, and decided which to escalate.",
      "I read Windows, Linux, firewall and IDS/IPS logs in training exercises to work out what had happened.",
      "I wrote up each case: what I found, how to fix it and what needed escalating.",
    ],
  },
]

export const learning = ["TryHackMe SAL1", "Threat hunting", "Malware analysis", "Cloud security on AWS"]

export const skills = [
  ["SIEM", "Microsoft Sentinel, Defender XDR, Splunk, OpenSearch"],
  ["Network", "Zeek, Wireshark, IDS/IPS, nmap, TCP/IP, DNS, HTTP, SSH"],
  ["Web", "SQL injection, XSS, CSRF and SSRF in PortSwigger labs"],
  ["Cloud", "AWS (EC2, IAM, CloudTrail), Kubernetes, Docker, Trivy, Falco"],
  ["Identity", "Active Directory groups and permissions"],
  ["Systems", "Windows, Linux"],
  ["Code", "Python, Bash, PowerShell"],
]
