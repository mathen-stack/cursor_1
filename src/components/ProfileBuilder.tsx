"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { Button, Field, SectionCard, StepNav, TextArea, TextInput } from "@/components/ui";
import {
  createEmptyCertification,
  createEmptyEducation,
  createEmptyExperience,
  createStarterProfile,
  profileIsReady,
} from "@/lib/profile-helpers";
import { loadProfile, saveProfile } from "@/lib/storage";
import type { Profile } from "@/lib/types";

function hydrateProfile(): Profile {
  const existing = loadProfile();
  if (!existing) return createStarterProfile();
  if (existing.experiences.length >= 3) return existing;
  return {
    ...existing,
    experiences: [
      ...existing.experiences,
      ...Array.from(
        { length: 3 - existing.experiences.length },
        () => createEmptyExperience(),
      ),
    ],
  };
}

export function ProfileBuilder() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(hydrateProfile);
  const [saved, setSaved] = useState(false);
  const [skillsText, setSkillsText] = useState(
    () => (loadProfile()?.skills ?? []).join(", "),
  );

  function update<K extends keyof Profile>(key: K, value: Profile[K]) {
    setProfile((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function persist() {
    const next = {
      ...profile,
      skills: skillsText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      experiences: profile.experiences.filter(
        (exp) => exp.company.trim() || exp.role.trim(),
      ),
      education: profile.education.filter(
        (edu) => edu.school.trim() || edu.degree.trim(),
      ),
      certifications: profile.certifications.filter((cert) => cert.name.trim()),
    };
    saveProfile(next);
    setProfile({
      ...next,
      experiences:
        next.experiences.length >= 3
          ? next.experiences
          : [
              ...next.experiences,
              ...Array.from(
                { length: 3 - next.experiences.length },
                () => createEmptyExperience(),
              ),
            ],
    });
    setSaved(true);
    return next;
  }

  function continueToJob() {
    const next = persist();
    if (!profileIsReady(next)) {
      alert("Add your name, email, and at least one experience to continue.");
      return;
    }
    router.push("/job");
  }

  return (
    <AppShell
      title="Profile Builder"
      subtitle="Enter the facts once. TailorCV will rewrite them for each job."
    >
      <StepNav current={1} />

      <SectionCard title="Contact" description="Shown at the top of every resume.">
        <div className="grid-2">
          <Field label="Full name">
            <TextInput
              value={profile.fullName}
              onChange={(e) => update("fullName", e.target.value)}
              placeholder="Alex Rivera"
              required
            />
          </Field>
          <Field label="Location">
            <TextInput
              value={profile.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="Austin, TX"
            />
          </Field>
          <Field label="Email">
            <TextInput
              type="email"
              value={profile.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="alex@email.com"
              required
            />
          </Field>
          <Field label="Phone">
            <TextInput
              value={profile.phone}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="+1 555 010 2030"
            />
          </Field>
          <Field label="LinkedIn">
            <TextInput
              value={profile.linkedin}
              onChange={(e) => update("linkedin", e.target.value)}
              placeholder="linkedin.com/in/alexrivera"
            />
          </Field>
          <Field label="Skills" hint="comma-separated">
            <TextInput
              value={skillsText}
              onChange={(e) => {
                setSkillsText(e.target.value);
                setSaved(false);
              }}
              placeholder="TypeScript, Product strategy, SQL"
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="Experience"
        description="Add up to three recent roles for the MVP. Repeat as needed."
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              update("experiences", [...profile.experiences, createEmptyExperience()])
            }
          >
            Add role
          </Button>
        }
      >
        <div className="stack-lg">
          {profile.experiences.map((exp, index) => (
            <div className="repeat-block" key={exp.id}>
              <div className="repeat-block-head">
                <h3>Role {index + 1}</h3>
                {profile.experiences.length > 1 ? (
                  <button
                    type="button"
                    className="text-link"
                    onClick={() =>
                      update(
                        "experiences",
                        profile.experiences.filter((item) => item.id !== exp.id),
                      )
                    }
                  >
                    Remove
                  </button>
                ) : null}
              </div>
              <div className="grid-2">
                <Field label="Company">
                  <TextInput
                    value={exp.company}
                    onChange={(e) => {
                      const experiences = [...profile.experiences];
                      experiences[index] = { ...exp, company: e.target.value };
                      update("experiences", experiences);
                    }}
                  />
                </Field>
                <Field label="Role">
                  <TextInput
                    value={exp.role}
                    onChange={(e) => {
                      const experiences = [...profile.experiences];
                      experiences[index] = { ...exp, role: e.target.value };
                      update("experiences", experiences);
                    }}
                  />
                </Field>
                <Field label="Location">
                  <TextInput
                    value={exp.location}
                    onChange={(e) => {
                      const experiences = [...profile.experiences];
                      experiences[index] = { ...exp, location: e.target.value };
                      update("experiences", experiences);
                    }}
                  />
                </Field>
                <Field label="Start date">
                  <TextInput
                    value={exp.startDate}
                    onChange={(e) => {
                      const experiences = [...profile.experiences];
                      experiences[index] = { ...exp, startDate: e.target.value };
                      update("experiences", experiences);
                    }}
                    placeholder="Jan 2022"
                  />
                </Field>
                <Field label="End date">
                  <TextInput
                    value={exp.endDate}
                    disabled={exp.current}
                    onChange={(e) => {
                      const experiences = [...profile.experiences];
                      experiences[index] = { ...exp, endDate: e.target.value };
                      update("experiences", experiences);
                    }}
                    placeholder="Present"
                  />
                </Field>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={exp.current}
                    onChange={(e) => {
                      const experiences = [...profile.experiences];
                      experiences[index] = {
                        ...exp,
                        current: e.target.checked,
                        endDate: e.target.checked ? "Present" : exp.endDate,
                      };
                      update("experiences", experiences);
                    }}
                  />
                  Currently work here
                </label>
              </div>
              <Field label="Highlights" hint="one achievement per line">
                <TextArea
                  rows={4}
                  value={exp.highlights.join("\n")}
                  onChange={(e) => {
                    const experiences = [...profile.experiences];
                    experiences[index] = {
                      ...exp,
                      highlights: e.target.value.split("\n"),
                    };
                    update("experiences", experiences);
                  }}
                  placeholder={"Led migration that cut deploy time 40%\nMentored 3 engineers"}
                />
              </Field>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Education"
        description="Degree, school, and dates."
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              update("education", [...profile.education, createEmptyEducation()])
            }
          >
            Add school
          </Button>
        }
      >
        <div className="stack-lg">
          {profile.education.map((edu, index) => (
            <div className="repeat-block" key={edu.id}>
              <div className="repeat-block-head">
                <h3>Education {index + 1}</h3>
                {profile.education.length > 1 ? (
                  <button
                    type="button"
                    className="text-link"
                    onClick={() =>
                      update(
                        "education",
                        profile.education.filter((item) => item.id !== edu.id),
                      )
                    }
                  >
                    Remove
                  </button>
                ) : null}
              </div>
              <div className="grid-2">
                <Field label="School">
                  <TextInput
                    value={edu.school}
                    onChange={(e) => {
                      const education = [...profile.education];
                      education[index] = { ...edu, school: e.target.value };
                      update("education", education);
                    }}
                  />
                </Field>
                <Field label="Degree">
                  <TextInput
                    value={edu.degree}
                    onChange={(e) => {
                      const education = [...profile.education];
                      education[index] = { ...edu, degree: e.target.value };
                      update("education", education);
                    }}
                    placeholder="B.S."
                  />
                </Field>
                <Field label="Field">
                  <TextInput
                    value={edu.field}
                    onChange={(e) => {
                      const education = [...profile.education];
                      education[index] = { ...edu, field: e.target.value };
                      update("education", education);
                    }}
                    placeholder="Computer Science"
                  />
                </Field>
                <Field label="Location">
                  <TextInput
                    value={edu.location}
                    onChange={(e) => {
                      const education = [...profile.education];
                      education[index] = { ...edu, location: e.target.value };
                      update("education", education);
                    }}
                  />
                </Field>
                <Field label="Start">
                  <TextInput
                    value={edu.startDate}
                    onChange={(e) => {
                      const education = [...profile.education];
                      education[index] = { ...edu, startDate: e.target.value };
                      update("education", education);
                    }}
                  />
                </Field>
                <Field label="End">
                  <TextInput
                    value={edu.endDate}
                    onChange={(e) => {
                      const education = [...profile.education];
                      education[index] = { ...edu, endDate: e.target.value };
                      update("education", education);
                    }}
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Certifications"
        description="Optional."
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              update("certifications", [
                ...profile.certifications,
                createEmptyCertification(),
              ])
            }
          >
            Add certification
          </Button>
        }
      >
        {profile.certifications.length === 0 ? (
          <p className="muted">No certifications yet.</p>
        ) : (
          <div className="stack-lg">
            {profile.certifications.map((cert, index) => (
              <div className="repeat-block" key={cert.id}>
                <div className="repeat-block-head">
                  <h3>Certification {index + 1}</h3>
                  <button
                    type="button"
                    className="text-link"
                    onClick={() =>
                      update(
                        "certifications",
                        profile.certifications.filter((item) => item.id !== cert.id),
                      )
                    }
                  >
                    Remove
                  </button>
                </div>
                <div className="grid-2">
                  <Field label="Name">
                    <TextInput
                      value={cert.name}
                      onChange={(e) => {
                        const certifications = [...profile.certifications];
                        certifications[index] = { ...cert, name: e.target.value };
                        update("certifications", certifications);
                      }}
                    />
                  </Field>
                  <Field label="Issuer">
                    <TextInput
                      value={cert.issuer}
                      onChange={(e) => {
                        const certifications = [...profile.certifications];
                        certifications[index] = { ...cert, issuer: e.target.value };
                        update("certifications", certifications);
                      }}
                    />
                  </Field>
                  <Field label="Date">
                    <TextInput
                      value={cert.date}
                      onChange={(e) => {
                        const certifications = [...profile.certifications];
                        certifications[index] = { ...cert, date: e.target.value };
                        update("certifications", certifications);
                      }}
                    />
                  </Field>
                  <Field label="URL" hint="optional">
                    <TextInput
                      value={cert.url ?? ""}
                      onChange={(e) => {
                        const certifications = [...profile.certifications];
                        certifications[index] = { ...cert, url: e.target.value };
                        update("certifications", certifications);
                      }}
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={() => persist()}>
          {saved ? "Saved" : "Save profile"}
        </Button>
        <Button type="button" onClick={continueToJob}>
          Continue to job description
        </Button>
      </div>
    </AppShell>
  );
}
