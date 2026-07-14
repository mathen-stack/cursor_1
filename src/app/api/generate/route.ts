import { NextResponse } from "next/server";
import { z } from "zod";
import { generateTailoredDocuments } from "@/lib/openai";
import {
  DEFAULT_GENERATION_OPTIONS,
  type Profile,
  type JobInput,
} from "@/lib/types";

const experienceSchema = z.object({
  id: z.string(),
  company: z.string(),
  role: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  current: z.boolean(),
  highlights: z.array(z.string()),
});

const educationSchema = z.object({
  id: z.string(),
  school: z.string(),
  degree: z.string(),
  field: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
});

const certificationSchema = z.object({
  id: z.string(),
  name: z.string(),
  issuer: z.string(),
  date: z.string(),
  url: z.string().optional(),
});

const profileSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().min(1),
  location: z.string(),
  email: z.string().email(),
  phone: z.string(),
  linkedin: z.string(),
  summary: z.string().optional(),
  experiences: z.array(experienceSchema).min(1),
  education: z.array(educationSchema),
  certifications: z.array(certificationSchema),
  skills: z.array(z.string()).optional(),
});

const jobSchema = z.object({
  title: z.string().min(1),
  company: z.string(),
  description: z.string().min(40),
  options: z.object({
    resumeLength: z.enum(["one_page", "two_page"]),
    tone: z.enum(["professional", "confident", "friendly", "executive"]),
    template: z.enum(["classic", "modern", "compact"]),
    seniority: z.enum(["junior", "mid", "senior", "lead", "executive"]),
    prioritizeAtsKeywords: z.boolean(),
  }),
});

const requestSchema = z.object({
  profile: profileSchema,
  job: jobSchema,
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = requestSchema.parse(body);

    const profile = parsed.profile as Profile;
    const job = {
      ...parsed.job,
      options: { ...DEFAULT_GENERATION_OPTIONS, ...parsed.job.options },
    } as JobInput;

    const { result, mode } = await generateTailoredDocuments(profile, job);

    return NextResponse.json({
      resume: result.resume,
      coverLetter: result.coverLetter,
      mode,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request", details: error.flatten() },
        { status: 400 },
      );
    }

    console.error("generate error", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Generation failed" },
      { status: 500 },
    );
  }
}
