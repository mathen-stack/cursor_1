"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import {
  Button,
  Field,
  SectionCard,
  Select,
  StepNav,
  TextArea,
  TextInput,
} from "@/components/ui";
import { createId } from "@/lib/ids";
import { profileIsReady } from "@/lib/profile-helpers";
import { loadProfile, saveDocument } from "@/lib/storage";
import {
  DEFAULT_GENERATION_OPTIONS,
  type DocumentBundle,
  type GenerationOptions,
  type JobInput,
  type Profile,
} from "@/lib/types";

export function JobDescriptionForm() {
  const router = useRouter();
  const [profile] = useState<Profile | null>(() => loadProfile());
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState<GenerationOptions>(DEFAULT_GENERATION_OPTIONS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(() =>
    profileIsReady(loadProfile())
      ? null
      : "Finish your profile before generating documents.",
  );
  const [modeNote, setModeNote] = useState<string | null>(null);

  function updateOption<K extends keyof GenerationOptions>(
    key: K,
    value: GenerationOptions[K],
  ) {
    setOptions((prev) => ({ ...prev, [key]: value }));
  }

  async function onGenerate() {
    if (!profile || !profileIsReady(profile)) {
      router.push("/profile");
      return;
    }

    if (!title.trim() || description.trim().length < 40) {
      setError("Add a job title and a job description (at least 40 characters).");
      return;
    }

    setLoading(true);
    setError(null);
    setModeNote(null);

    const job: JobInput = {
      title: title.trim(),
      company: company.trim(),
      description: description.trim(),
      options,
    };

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, job }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Generation failed");
      }

      const now = new Date().toISOString();
      const bundle: DocumentBundle = {
        id: createId(),
        createdAt: now,
        updatedAt: now,
        job,
        resume: payload.resume,
        coverLetter: payload.coverLetter,
        profileSnapshot: profile,
      };

      saveDocument(bundle);
      if (payload.mode === "demo") {
        setModeNote("Generated in demo mode (no OPENAI_API_KEY).");
      }
      router.push(`/editor/${bundle.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell
      title="Job Description"
      subtitle="Paste the role, set tone and length, then generate a tailored resume and cover letter."
    >
      <StepNav current={2} />

      <SectionCard title="Target role">
        <div className="grid-2">
          <Field label="Job title">
            <TextInput
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Senior Product Designer"
            />
          </Field>
          <Field label="Company" hint="optional">
            <TextInput
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Northwind"
            />
          </Field>
        </div>
        <Field label="Job description">
          <TextArea
            rows={12}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Paste the full job description here..."
          />
        </Field>
      </SectionCard>

      <SectionCard
        title="Generation options"
        description="Your fixed prompt knobs for the MVP."
      >
        <div className="grid-2">
          <Field label="Resume length">
            <Select
              value={options.resumeLength}
              onChange={(e) =>
                updateOption("resumeLength", e.target.value as GenerationOptions["resumeLength"])
              }
            >
              <option value="one_page">One page</option>
              <option value="two_page">Two pages</option>
            </Select>
          </Field>
          <Field label="Tone">
            <Select
              value={options.tone}
              onChange={(e) =>
                updateOption("tone", e.target.value as GenerationOptions["tone"])
              }
            >
              <option value="professional">Professional</option>
              <option value="confident">Confident</option>
              <option value="friendly">Friendly</option>
              <option value="executive">Executive</option>
            </Select>
          </Field>
          <Field label="Template">
            <Select
              value={options.template}
              onChange={(e) =>
                updateOption("template", e.target.value as GenerationOptions["template"])
              }
            >
              <option value="modern">Modern</option>
              <option value="classic">Classic</option>
              <option value="compact">Compact</option>
            </Select>
          </Field>
          <Field label="Seniority level">
            <Select
              value={options.seniority}
              onChange={(e) =>
                updateOption("seniority", e.target.value as GenerationOptions["seniority"])
              }
            >
              <option value="junior">Junior</option>
              <option value="mid">Mid</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead</option>
              <option value="executive">Executive</option>
            </Select>
          </Field>
        </div>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={options.prioritizeAtsKeywords}
            onChange={(e) => updateOption("prioritizeAtsKeywords", e.target.checked)}
          />
          Prioritize ATS keywords from the job description
        </label>
      </SectionCard>

      {error ? <p className="error-banner">{error}</p> : null}
      {modeNote ? <p className="info-banner">{modeNote}</p> : null}

      <div className="form-actions">
        <Button type="button" variant="secondary" onClick={() => router.push("/profile")}>
          Back to profile
        </Button>
        <Button type="button" onClick={onGenerate} disabled={loading}>
          {loading ? "Generating..." : "Generate resume & cover letter"}
        </Button>
      </div>
    </AppShell>
  );
}
