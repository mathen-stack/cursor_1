export type Experience = {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  highlights: string[];
};

export type Education = {
  id: string;
  school: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
};

export type Certification = {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url?: string;
};

export type Profile = {
  id?: string;
  fullName: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  summary?: string;
  experiences: Experience[];
  education: Education[];
  certifications: Certification[];
  skills?: string[];
};

export type ResumeLength = "one_page" | "two_page";
export type Tone = "professional" | "confident" | "friendly" | "executive";
export type Template = "classic" | "modern" | "compact";
export type Seniority = "junior" | "mid" | "senior" | "lead" | "executive";

export type GenerationOptions = {
  resumeLength: ResumeLength;
  tone: Tone;
  template: Template;
  seniority: Seniority;
  prioritizeAtsKeywords: boolean;
};

export type JobInput = {
  title: string;
  company: string;
  description: string;
  options: GenerationOptions;
};

export type GeneratedExperience = {
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  bullets: string[];
};

export type GeneratedEducation = {
  school: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
};

export type GeneratedCertification = {
  name: string;
  issuer: string;
  date: string;
};

export type TailoredResume = {
  fullName: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  headline: string;
  summary: string;
  skills: string[];
  experiences: GeneratedExperience[];
  education: GeneratedEducation[];
  certifications: GeneratedCertification[];
};

export type CoverLetter = {
  greeting: string;
  paragraphs: string[];
  closing: string;
  signature: string;
};

export type DocumentBundle = {
  id: string;
  createdAt: string;
  updatedAt: string;
  job: JobInput;
  resume: TailoredResume;
  coverLetter: CoverLetter;
  profileSnapshot: Profile;
};

export const DEFAULT_GENERATION_OPTIONS: GenerationOptions = {
  resumeLength: "one_page",
  tone: "professional",
  template: "modern",
  seniority: "mid",
  prioritizeAtsKeywords: true,
};

export const EMPTY_PROFILE: Profile = {
  fullName: "",
  location: "",
  email: "",
  phone: "",
  linkedin: "",
  experiences: [],
  education: [],
  certifications: [],
  skills: [],
};
