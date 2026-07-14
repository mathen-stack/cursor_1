import { createId } from "@/lib/ids";
import type { Certification, Education, Experience, Profile } from "@/lib/types";
import { EMPTY_PROFILE } from "@/lib/types";

export function createEmptyExperience(): Experience {
  return {
    id: createId(),
    company: "",
    role: "",
    location: "",
    startDate: "",
    endDate: "",
    current: false,
    highlights: [""],
  };
}

export function createEmptyEducation(): Education {
  return {
    id: createId(),
    school: "",
    degree: "",
    field: "",
    location: "",
    startDate: "",
    endDate: "",
  };
}

export function createEmptyCertification(): Certification {
  return {
    id: createId(),
    name: "",
    issuer: "",
    date: "",
    url: "",
  };
}

export function createStarterProfile(): Profile {
  return {
    ...EMPTY_PROFILE,
    experiences: [
      createEmptyExperience(),
      createEmptyExperience(),
      createEmptyExperience(),
    ],
    education: [createEmptyEducation()],
    certifications: [],
    skills: [],
  };
}

export function profileIsReady(profile: Profile | null): boolean {
  if (!profile) return false;
  if (!profile.fullName.trim() || !profile.email.trim()) return false;
  return profile.experiences.some(
    (exp) => exp.company.trim() && exp.role.trim(),
  );
}
