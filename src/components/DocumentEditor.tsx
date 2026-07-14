"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { Button, Field, SectionCard, StepNav, TextArea, TextInput } from "@/components/ui";
import { getDocument, saveDocument } from "@/lib/storage";
import type { CoverLetter, DocumentBundle, TailoredResume } from "@/lib/types";

export function DocumentEditor({ documentId }: { documentId: string }) {
  const router = useRouter();
  const [bundle, setBundle] = useState<DocumentBundle | null>(() =>
    getDocument(documentId),
  );
  const [tab, setTab] = useState<"resume" | "cover">("resume");
  const [saved, setSaved] = useState(false);

  if (!bundle) {
    return (
      <AppShell title="Editor" subtitle="We could not find that draft in this browser.">
        <div className="empty-state">
          <p>Generate a new tailored document from a job description.</p>
          <Link href="/job" className="btn btn-primary">
            Go to job input
          </Link>
        </div>
      </AppShell>
    );
  }

  function persist(next: DocumentBundle, markSaved = false) {
    const updated = { ...next, updatedAt: new Date().toISOString() };
    saveDocument(updated);
    setBundle(updated);
    setSaved(markSaved);
  }

  function updateResume<K extends keyof TailoredResume>(key: K, value: TailoredResume[K]) {
    if (!bundle) return;
    persist({
      ...bundle,
      resume: { ...bundle.resume, [key]: value },
    });
  }

  function updateCover<K extends keyof CoverLetter>(key: K, value: CoverLetter[K]) {
    if (!bundle) return;
    persist({
      ...bundle,
      coverLetter: { ...bundle.coverLetter, [key]: value },
    });
  }

  const { resume, coverLetter, job } = bundle;

  return (
    <AppShell
      title="Resume & Cover Letter Editor"
      subtitle={`Tailored for ${job.title}${job.company ? ` at ${job.company}` : ""}.`}
    >
      <StepNav current={3} />

      <div className="tab-row">
        <button
          type="button"
          className={tab === "resume" ? "tab active" : "tab"}
          onClick={() => setTab("resume")}
        >
          Resume
        </button>
        <button
          type="button"
          className={tab === "cover" ? "tab active" : "tab"}
          onClick={() => setTab("cover")}
        >
          Cover letter
        </button>
      </div>

      {tab === "resume" ? (
        <div className="stack-lg">
          <SectionCard title="Header">
            <div className="grid-2">
              <Field label="Full name">
                <TextInput
                  value={resume.fullName}
                  onChange={(e) => updateResume("fullName", e.target.value)}
                />
              </Field>
              <Field label="Headline">
                <TextInput
                  value={resume.headline}
                  onChange={(e) => updateResume("headline", e.target.value)}
                />
              </Field>
              <Field label="Email">
                <TextInput
                  value={resume.email}
                  onChange={(e) => updateResume("email", e.target.value)}
                />
              </Field>
              <Field label="Phone">
                <TextInput
                  value={resume.phone}
                  onChange={(e) => updateResume("phone", e.target.value)}
                />
              </Field>
              <Field label="Location">
                <TextInput
                  value={resume.location}
                  onChange={(e) => updateResume("location", e.target.value)}
                />
              </Field>
              <Field label="LinkedIn">
                <TextInput
                  value={resume.linkedin}
                  onChange={(e) => updateResume("linkedin", e.target.value)}
                />
              </Field>
            </div>
            <Field label="Summary">
              <TextArea
                rows={4}
                value={resume.summary}
                onChange={(e) => updateResume("summary", e.target.value)}
              />
            </Field>
            <Field label="Skills" hint="comma-separated">
              <TextInput
                value={resume.skills.join(", ")}
                onChange={(e) =>
                  updateResume(
                    "skills",
                    e.target.value
                      .split(",")
                      .map((item) => item.trim())
                      .filter(Boolean),
                  )
                }
              />
            </Field>
          </SectionCard>

          <SectionCard title="Experience">
            <div className="stack-lg">
              {resume.experiences.map((exp, index) => (
                <div className="repeat-block" key={`${exp.company}-${index}`}>
                  <h3>
                    {exp.role || "Role"} — {exp.company || "Company"}
                  </h3>
                  <div className="grid-2">
                    <Field label="Role">
                      <TextInput
                        value={exp.role}
                        onChange={(e) => {
                          const experiences = [...resume.experiences];
                          experiences[index] = { ...exp, role: e.target.value };
                          updateResume("experiences", experiences);
                        }}
                      />
                    </Field>
                    <Field label="Company">
                      <TextInput
                        value={exp.company}
                        onChange={(e) => {
                          const experiences = [...resume.experiences];
                          experiences[index] = { ...exp, company: e.target.value };
                          updateResume("experiences", experiences);
                        }}
                      />
                    </Field>
                  </div>
                  <Field label="Bullets" hint="one per line">
                    <TextArea
                      rows={5}
                      value={exp.bullets.join("\n")}
                      onChange={(e) => {
                        const experiences = [...resume.experiences];
                        experiences[index] = {
                          ...exp,
                          bullets: e.target.value.split("\n").filter(Boolean),
                        };
                        updateResume("experiences", experiences);
                      }}
                    />
                  </Field>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      ) : (
        <SectionCard title="Cover letter">
          <Field label="Greeting">
            <TextInput
              value={coverLetter.greeting}
              onChange={(e) => updateCover("greeting", e.target.value)}
            />
          </Field>
          <Field label="Body paragraphs" hint="separate paragraphs with a blank line">
            <TextArea
              rows={12}
              value={coverLetter.paragraphs.join("\n\n")}
              onChange={(e) =>
                updateCover(
                  "paragraphs",
                  e.target.value
                    .split(/\n\s*\n/)
                    .map((part) => part.trim())
                    .filter(Boolean),
                )
              }
            />
          </Field>
          <div className="grid-2">
            <Field label="Closing">
              <TextInput
                value={coverLetter.closing}
                onChange={(e) => updateCover("closing", e.target.value)}
              />
            </Field>
            <Field label="Signature">
              <TextInput
                value={coverLetter.signature}
                onChange={(e) => updateCover("signature", e.target.value)}
              />
            </Field>
          </div>
        </SectionCard>
      )}

      <div className="form-actions">
        <Button
          type="button"
          variant="secondary"
          onClick={() => persist(bundle, true)}
        >
          {saved ? "Saved" : "Save edits"}
        </Button>
        <Button type="button" onClick={() => router.push(`/download/${bundle.id}`)}>
          Continue to download
        </Button>
      </div>
    </AppShell>
  );
}
