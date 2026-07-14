import { z } from "zod";

export const tailoredResumeSchema = z.object({
  fullName: z.string(),
  location: z.string(),
  email: z.string(),
  phone: z.string(),
  linkedin: z.string(),
  headline: z.string(),
  summary: z.string(),
  skills: z.array(z.string()),
  experiences: z.array(
    z.object({
      company: z.string(),
      role: z.string(),
      location: z.string(),
      startDate: z.string(),
      endDate: z.string(),
      bullets: z.array(z.string()),
    }),
  ),
  education: z.array(
    z.object({
      school: z.string(),
      degree: z.string(),
      field: z.string(),
      location: z.string(),
      startDate: z.string(),
      endDate: z.string(),
    }),
  ),
  certifications: z.array(
    z.object({
      name: z.string(),
      issuer: z.string(),
      date: z.string(),
    }),
  ),
});

export const coverLetterSchema = z.object({
  greeting: z.string(),
  paragraphs: z.array(z.string()).min(1),
  closing: z.string(),
  signature: z.string(),
});

export const generationResultSchema = z.object({
  resume: tailoredResumeSchema,
  coverLetter: coverLetterSchema,
});

export type GenerationResult = z.infer<typeof generationResultSchema>;
