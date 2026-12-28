export const GITHUB = "https://github.com/AhmedCyber-01"
export const LINKEDIN = "https://linkedin.com/in/mohammad-ahmed-586425295"
export const EMAIL = "mdahmed.0104@gmail.com"

// Beacon-Tower comes first, with its own full screen.
export const projects = [
  {
    name: "Cloud Security Lab on AWS",
    text: "I ran a small Kubernetes cluster on AWS and scanned what was on it. Rebuilding one container image took its known vulnerabilities from 94 to 4. CloudTrail also caught me using the root account.",
    image: "cloud",
    alt: "Trivy scan totals before and after the rebuild",
    link: `${GITHUB}/Cloud-Security-Lab-on-AWS`,
  },
  {
    name: "Enterprise Windows IAM Lab",
    text: "A Windows domain with nine access groups. Testing them turned up one leftover permission I had missed.",
    image: "iam",
    alt: "An HR user being denied access to the Finance share",
    link: `${GITHUB}/Enterprise-Windows-Security-IAM-Lab`,
  },
  {
    name: "Network Detection Lab",
    text: "I attacked my own Zeek and OpenSearch setup from Kali, then caught the port scan, SSH brute force and DNS tunneling in the logs.",
    image: "net",
    alt: "nmap scan of my server before the fix",
    link: `${GITHUB}/Network-Detection-Lab-Zeek-OpenSearch`,
  },
  {
    name: "The Splunk Project",
    text: "Six labs on sample logs. In the last one, an outside IP failed 20 logins as administrator and got in about half an hour later.",
    image: "splunk",
    alt: "My SSH dashboard in Splunk",
    link: `${GITHUB}/The-Splunk-Project`,
  },
  {
    name: "MarketingAICopy",
    text: "Writes short marketing copy in the tone you pick. The original app had stopped working, so I moved it to a free AI model and redesigned it.",
    image: "copy",
    alt: "The home page of the copywriting app",
    link: `${GITHUB}/MarketingAICopy`,
  },
  {
    name: "Identity Hygiene Monitor",
    text: "A Python tool that checks AD, Entra ID, Okta and Duo exports for risky accounts and sign-ins. On a made-up company, tuning cut the false alerts from 20 to 1. It still misses one slow password spray.",
    image: "identity",
    alt: "Alert counts before and after tuning",
    link: `${GITHUB}/Identity-Hygiene-Monitor`,
  },
  {
    name: "Certificate and Key Inventory",
    text: "A Python tool that lists certificates, SSH keys, cloud keys and weak encryption, and says what to fix first. On my practice company, replacing the bad certificates and SSH keys took it from 26 findings to 13.",
    image: "certs",
    alt: "The tool's output before and after replacing the certificates and keys",
    link: `${GITHUB}/Certificate-Key-Inventory`,
  },
  {
    name: "Packet Analysis Lab",
    text: "I broke an HTTPS connection in five ways and found each cause in Wireshark. A refused connection gets an instant reset, while a firewall drop gets no answer at all.",
    image: "packets",
    alt: "Wireshark showing a certificate expired alert",
    link: `${GITHUB}/Packet-Analysis-Lab`,
  },
  {
    name: "WAF and Reverse Proxy Lab",
    text: "I put a web application firewall in front of two small app servers. It blocked my SQL injection, but also a harmless help article, so I wrote a small exception for that one field on that one page.",
    image: "waf",
    alt: "The exception I wrote for the help article",
    link: `${GITHUB}/WAF-Reverse-Proxy-Lab`,
  },
]

export const certifications = [
  ["TryHackMe SOC Level 1", ""],
  ["TryHackMe Advent of Cyber", "2025"],
  ["LetsDefend SOC Analyst path", ""],
  ["Google Cybersecurity Certificate", "2024"],
]

export const jobs = [
  {
    role: "SOC Analyst Intern",
    place: "Full Stack Academy, Hyderabad",
    when: "Oct 2025 to Mar 2026",
    points: [
      "I investigated alerts for phishing, malware, brute force, privilege escalation and suspicious logins in Microsoft Sentinel and Defender XDR.",
      "I read Windows, Linux, firewall and IDS/IPS logs to work out what had happened.",
      "I wrote up what I found, what was fixed and what needed escalating, and followed each incident until it was closed.",
    ],
  },
  {
    role: "Web Security Researcher",
    place: "Independent",
    when: "Apr 2026 to present",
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
