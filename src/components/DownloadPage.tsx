"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { Button, StepNav } from "@/components/ui";
import {
  buildCoverLetterDocx,
  buildResumeDocx,
  downloadBlob,
} from "@/lib/docx";
import { buildCoverLetterPdfBlob, buildResumePdfBlob } from "@/lib/pdf";
import { getDocument } from "@/lib/storage";
import type { DocumentBundle } from "@/lib/types";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
}

export function DownloadPage({ documentId }: { documentId: string }) {
  const router = useRouter();
  const [bundle] = useState<DocumentBundle | null>(() => getDocument(documentId));
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!bundle) {
    return (
      <AppShell title="Download" subtitle="We could not find that draft in this browser.">
        <div className="empty-state">
          <p>Generate a document first, then come back to download.</p>
          <Link href="/job" className="btn btn-primary">
            Go to job input
          </Link>
        </div>
      </AppShell>
    );
  }

  const base = slugify(
    `${bundle.resume.fullName || "resume"}-${bundle.job.title || "role"}`,
  );

  async function run(label: string, action: () => Promise<void>) {
    setBusy(label);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <AppShell
      title="Download"
      subtitle="Export your tailored resume and cover letter as DOCX or PDF."
    >
      <StepNav current={4} />

      <section className="download-panel">
        <div className="download-preview">
          <p className="eyebrow">Ready for</p>
          <h2>
            {bundle.job.title}
            {bundle.job.company ? ` · ${bundle.job.company}` : ""}
          </h2>
          <p>
            Template: {bundle.job.options.template} · Tone: {bundle.job.options.tone} ·{" "}
            {bundle.job.options.resumeLength === "one_page" ? "One page" : "Two pages"}
          </p>
        </div>

        <div className="download-grid">
          <div className="download-item">
            <h3>Resume</h3>
            <p>DOCX via docx.js · PDF via React-pdf</p>
            <div className="button-row">
              <Button
                type="button"
                disabled={Boolean(busy)}
                onClick={() =>
                  run("resume-docx", async () => {
                    const blob = await buildResumeDocx(
                      bundle.resume,
                      bundle.job.options.template,
                    );
                    downloadBlob(blob, `${base}-resume.docx`);
                  })
                }
              >
                {busy === "resume-docx" ? "Preparing..." : "Download DOCX"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={Boolean(busy)}
                onClick={() =>
                  run("resume-pdf", async () => {
                    const blob = await buildResumePdfBlob(
                      bundle.resume,
                      bundle.job.options.template,
                    );
                    downloadBlob(blob, `${base}-resume.pdf`);
                  })
                }
              >
                {busy === "resume-pdf" ? "Preparing..." : "Download PDF"}
              </Button>
            </div>
          </div>

          <div className="download-item">
            <h3>Cover letter</h3>
            <p>Same formats, ready to send with the resume.</p>
            <div className="button-row">
              <Button
                type="button"
                disabled={Boolean(busy)}
                onClick={() =>
                  run("cover-docx", async () => {
                    const blob = await buildCoverLetterDocx(bundle.coverLetter);
                    downloadBlob(blob, `${base}-cover-letter.docx`);
                  })
                }
              >
                {busy === "cover-docx" ? "Preparing..." : "Download DOCX"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={Boolean(busy)}
                onClick={() =>
                  run("cover-pdf", async () => {
                    const blob = await buildCoverLetterPdfBlob(bundle.coverLetter);
                    downloadBlob(blob, `${base}-cover-letter.pdf`);
                  })
                }
              >
                {busy === "cover-pdf" ? "Preparing..." : "Download PDF"}
              </Button>
            </div>
          </div>
        </div>

        {error ? <p className="error-banner">{error}</p> : null}

        <div className="form-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={() => router.push(`/editor/${bundle.id}`)}
          >
            Back to editor
          </Button>
          <Button type="button" variant="ghost" onClick={() => router.push("/job")}>
            Tailor another job
          </Button>
        </div>
      </section>
    </AppShell>
  );
}
