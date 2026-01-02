export interface BlogPost {
  id: number
  title: string
  excerpt: string
  date: string
  readTime: string
  slug: string
  content: string
}

export const blogPosts: BlogPost[] = [
  {
    id: 1,
    title: "Understanding MITRE ATT&CK Framework",
    excerpt:
      "A comprehensive guide to leveraging MITRE ATT&CK for threat hunting and incident response in modern security operations...",
    date: "2025-01-15",
    readTime: "8 min read",
    slug: "understanding-mitre-attack",
    content:
      "The MITRE ATT&CK framework is a curated knowledge base of adversary tactics and techniques observed in the wild. In a SOC workflow, ATT&CK helps map alerts to concrete behaviors, prioritize investigations, and build detection rules.\n\nKey takeaways:\n• Use ATT&CK tactics (Initial Access, Execution, Persistence...) to structure investigations.\n• Map SIEM rules to ATT&CK techniques to measure coverage.\n• Continuously iterate detections using purple-team feedback.",
  },
  {
    id: 2,
    title: "Analyzing Phishing Campaigns: A SOC Perspective",
    excerpt:
      "Deep dive into analyzing sophisticated phishing attacks and building effective detection rules for enterprise security...",
    date: "2025-01-10",
    readTime: "12 min read",
    slug: "analyzing-phishing-campaigns",
    content:
      "Modern phishing goes beyond basic spoofing. This post breaks down sandboxing attachments, URL detonation, and log correlation across mail gateways and endpoints.\n\nPractical steps:\n• Extract and decode URLs safely; check for redirects and lookalikes.\n• Correlate mail gateway logs with endpoint DNS/HTTP telemetry.\n• Use YARA/IOC feeds to enrich investigations and automate blocking.",
  },
]
