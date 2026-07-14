"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui";
import { deleteDocument, loadDocuments } from "@/lib/storage";
import type { DocumentBundle } from "@/lib/types";

export function DocumentsList() {
  const [documents, setDocuments] = useState<DocumentBundle[]>(() => loadDocuments());

  return (
    <AppShell
      title="Documents"
      subtitle="Local drafts from this browser. Supabase sync lands when Auth is configured."
    >
      {documents.length === 0 ? (
        <div className="empty-state">
          <p>No tailored documents yet.</p>
          <Link href="/job" className="btn btn-primary">
            Create from a job description
          </Link>
        </div>
      ) : (
        <ul className="doc-list">
          {documents.map((doc) => (
            <li key={doc.id}>
              <div>
                <h3>
                  {doc.job.title}
                  {doc.job.company ? ` · ${doc.job.company}` : ""}
                </h3>
                <p>
                  Updated {new Date(doc.updatedAt).toLocaleString()} ·{" "}
                  {doc.job.options.template} template
                </p>
              </div>
              <div className="button-row">
                <Link href={`/editor/${doc.id}`} className="btn btn-secondary">
                  Edit
                </Link>
                <Link href={`/download/${doc.id}`} className="btn btn-primary">
                  Download
                </Link>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    deleteDocument(doc.id);
                    setDocuments(loadDocuments());
                  }}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
