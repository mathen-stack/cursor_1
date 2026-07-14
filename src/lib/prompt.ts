import type { GenerationOptions, JobInput, Profile } from "@/lib/types";

export function buildSystemPrompt(options: GenerationOptions): string {
  const lengthGuide =
    options.resumeLength === "one_page"
      ? "Keep the resume to roughly one page: concise bullets, 3-5 experiences max with 3-5 bullets each."
      : "Allow up to two pages: richer bullets and more role detail when justified.";

  const atsGuide = options.prioritizeAtsKeywords
    ? "Prioritize natural inclusion of ATS keywords from the job description in the summary, skills, and bullets. Never keyword-stuff."
    : "Optimize for human readability first; include keywords only when they fit naturally.";

  return [
    "You are an expert resume and cover letter writer.",
    "Rewrite the candidate profile to target the provided job description.",
    "Return ONLY valid JSON matching the schema. No markdown.",
    `Tone: ${options.tone}.`,
    `Seniority framing: ${options.seniority}.`,
    `Template style hint: ${options.template} (affects density and phrasing, not layout markup).`,
    lengthGuide,
    atsGuide,
    "Rules:",
    "- Never invent employers, degrees, certifications, or dates that are not in the profile.",
    "- You may rephrase achievements, emphasize relevant skills, and reorder bullets.",
    "- Quantify only when the source material supports it.",
    "- Cover letter should be 3-4 short paragraphs, specific to the role and company.",
    "- Skills should be a focused list of 8-16 items relevant to the job.",
  ].join("\n");
}

export function buildUserPrompt(profile: Profile, job: JobInput): string {
  return JSON.stringify(
    {
      profile,
      job: {
        title: job.title,
        company: job.company,
        description: job.description,
      },
      options: job.options,
      outputSchema: {
        resume: {
          fullName: "string",
          location: "string",
          email: "string",
          phone: "string",
          linkedin: "string",
          headline: "string",
          summary: "string",
          skills: ["string"],
          experiences: [
            {
              company: "string",
              role: "string",
              location: "string",
              startDate: "string",
              endDate: "string",
              bullets: ["string"],
            },
          ],
          education: [
            {
              school: "string",
              degree: "string",
              field: "string",
              location: "string",
              startDate: "string",
              endDate: "string",
            },
          ],
          certifications: [
            {
              name: "string",
              issuer: "string",
              date: "string",
            },
          ],
        },
        coverLetter: {
          greeting: "string",
          paragraphs: ["string"],
          closing: "string",
          signature: "string",
        },
      },
    },
    null,
    2,
  );
}
