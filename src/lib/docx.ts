import {
  AlignmentType,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import type { CoverLetter, TailoredResume, Template } from "@/lib/types";

function contactLine(resume: TailoredResume): string {
  return [resume.location, resume.email, resume.phone, resume.linkedin]
    .filter(Boolean)
    .join("  ·  ");
}

export async function buildResumeDocx(
  resume: TailoredResume,
  template: Template = "modern",
): Promise<Blob> {
  const spacing = template === "compact" ? 80 : 120;

  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: resume.fullName,
          bold: true,
          size: template === "classic" ? 32 : 36,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: spacing },
      children: [new TextRun({ text: contactLine(resume), size: 18 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: spacing },
      children: [
        new TextRun({
          text: resume.headline,
          italics: true,
          size: 20,
        }),
      ],
    }),
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      children: [new TextRun({ text: "Summary", bold: true })],
    }),
    new Paragraph({
      spacing: { after: spacing },
      children: [new TextRun({ text: resume.summary, size: 20 })],
    }),
  ];

  if (resume.skills.length) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "Skills", bold: true })],
      }),
      new Paragraph({
        spacing: { after: spacing },
        children: [new TextRun({ text: resume.skills.join(" · "), size: 20 })],
      }),
    );
  }

  if (resume.experiences.length) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "Experience", bold: true })],
      }),
    );

    for (const exp of resume.experiences) {
      children.push(
        new Paragraph({
          spacing: { before: 80 },
          children: [
            new TextRun({ text: exp.role, bold: true, size: 22 }),
            new TextRun({ text: `  —  ${exp.company}`, size: 22 }),
          ],
        }),
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: `${exp.startDate} – ${exp.endDate}${exp.location ? `  |  ${exp.location}` : ""}`,
              size: 18,
              italics: true,
            }),
          ],
        }),
      );

      for (const bullet of exp.bullets) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            children: [new TextRun({ text: bullet, size: 20 })],
          }),
        );
      }
    }
  }

  if (resume.education.length) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 160 },
        children: [new TextRun({ text: "Education", bold: true })],
      }),
    );

    for (const edu of resume.education) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${edu.degree}${edu.field ? ` in ${edu.field}` : ""}`,
              bold: true,
              size: 20,
            }),
          ],
        }),
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({
              text: `${edu.school}${edu.location ? ` · ${edu.location}` : ""} · ${edu.startDate} – ${edu.endDate}`,
              size: 18,
            }),
          ],
        }),
      );
    }
  }

  if (resume.certifications.length) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "Certifications", bold: true })],
      }),
    );

    for (const cert of resume.certifications) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `${cert.name} — ${cert.issuer}${cert.date ? ` (${cert.date})` : ""}`,
              size: 20,
            }),
          ],
        }),
      );
    }
  }

  const doc = new Document({
    sections: [{ children }],
  });

  return Packer.toBlob(doc);
}

export async function buildCoverLetterDocx(letter: CoverLetter): Promise<Blob> {
  const children: Paragraph[] = [
    new Paragraph({
      spacing: { after: 200 },
      children: [new TextRun({ text: letter.greeting, size: 22 })],
    }),
    ...letter.paragraphs.map(
      (paragraph) =>
        new Paragraph({
          spacing: { after: 200 },
          children: [new TextRun({ text: paragraph, size: 22 })],
        }),
    ),
    new Paragraph({
      spacing: { before: 120, after: 40 },
      children: [new TextRun({ text: letter.closing, size: 22 })],
    }),
    new Paragraph({
      children: [new TextRun({ text: letter.signature, size: 22 })],
    }),
  ];

  const doc = new Document({
    sections: [{ children }],
  });

  return Packer.toBlob(doc);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
