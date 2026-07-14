import type { GenerationResult } from "@/lib/generation-schema";
import type { JobInput, Profile } from "@/lib/types";

function extractKeywords(description: string): string[] {
  const stop = new Set([
    "and",
    "the",
    "with",
    "for",
    "you",
    "your",
    "our",
    "will",
    "this",
    "that",
    "from",
    "have",
    "are",
    "was",
    "were",
    "been",
    "being",
    "into",
    "able",
    "work",
    "team",
    "role",
    "job",
    "experience",
    "years",
    "using",
    "including",
    "across",
    "about",
    "such",
    "need",
    "needs",
    "must",
    "should",
    "their",
    "they",
    "them",
    "who",
    "what",
    "when",
    "where",
    "which",
    "while",
    "over",
    "under",
    "than",
    "then",
    "also",
    "more",
    "most",
    "other",
    "into",
    "through",
    "strong",
    "senior",
    "junior",
    "lead",
  ]);

  const words = description
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !stop.has(word));

  const counts = new Map<string, number>();
  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word.replace(/^\w/, (c) => c.toUpperCase()));
}

/** Deterministic offline generator used when OPENAI_API_KEY is unset. */
export function demoGenerate(profile: Profile, job: JobInput): GenerationResult {
  const keywords = extractKeywords(job.description);
  const skills = Array.from(
    new Set([...(profile.skills ?? []), ...keywords].filter(Boolean)),
  ).slice(0, 14);

  const toneLead =
    job.options.tone === "executive"
      ? "Seasoned leader"
      : job.options.tone === "confident"
        ? "Results-driven professional"
        : job.options.tone === "friendly"
          ? "Collaborative professional"
          : "Accomplished professional";

  const experiences = profile.experiences.slice(0, 3).map((exp) => ({
    company: exp.company,
    role: exp.role,
    location: exp.location,
    startDate: exp.startDate,
    endDate: exp.current ? "Present" : exp.endDate,
    bullets: (
      exp.highlights.length > 0
        ? exp.highlights
        : [
            `Delivered outcomes aligned to ${job.title} priorities at ${exp.company}.`,
            `Partnered cross-functionally to ship work relevant to ${job.company || "the target role"}.`,
            keywords[0]
              ? `Applied ${keywords[0]} and related practices to improve team impact.`
              : "Improved process quality and delivery reliability.",
          ]
    )
      .slice(0, job.options.resumeLength === "one_page" ? 4 : 6)
      .map((bullet) => {
        if (!job.options.prioritizeAtsKeywords || keywords.length === 0) {
          return bullet;
        }
        const keyword = keywords[0];
        if (bullet.toLowerCase().includes(keyword.toLowerCase())) return bullet;
        return `${bullet.replace(/\.$/, "")}; strengthened ${keyword} outcomes.`;
      }),
  }));

  const companyLabel = job.company || "your team";

  return {
    resume: {
      fullName: profile.fullName,
      location: profile.location,
      email: profile.email,
      phone: profile.phone,
      linkedin: profile.linkedin,
      headline: `${job.title}${job.company ? ` candidate for ${job.company}` : ""}`.trim(),
      summary: `${toneLead} targeting ${job.title} opportunities. Combines hands-on delivery with ${job.options.seniority}-level ownership. ${
        keywords.length
          ? `Strengths include ${keywords.slice(0, 4).join(", ")}.`
          : "Focused on clear impact and measurable results."
      }`,
      skills,
      experiences,
      education: profile.education.map((edu) => ({
        school: edu.school,
        degree: edu.degree,
        field: edu.field,
        location: edu.location,
        startDate: edu.startDate,
        endDate: edu.endDate,
      })),
      certifications: profile.certifications.map((cert) => ({
        name: cert.name,
        issuer: cert.issuer,
        date: cert.date,
      })),
    },
    coverLetter: {
      greeting: job.company ? `Dear ${job.company} Hiring Team,` : "Dear Hiring Manager,",
      paragraphs: [
        `I am writing to apply for the ${job.title} role at ${companyLabel}. My background across ${
          profile.experiences[0]?.company || "relevant teams"
        } maps closely to the needs described in your posting.`,
        `Recently, I have focused on work that mirrors this role: ${
          keywords.slice(0, 3).join(", ") || "delivery, collaboration, and measurable outcomes"
        }. I am comfortable operating at a ${job.options.seniority} level and communicating with both technical and non-technical stakeholders.`,
        `I would welcome the chance to bring this experience to ${companyLabel} and help advance the goals outlined in the job description.`,
      ],
      closing: "Sincerely,",
      signature: profile.fullName || "Candidate",
    },
  };
}
