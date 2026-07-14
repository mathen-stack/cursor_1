import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  pdf,
} from "@react-pdf/renderer";
import type { CoverLetter, TailoredResume, Template } from "@/lib/types";

const styles = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingBottom: 36,
    paddingHorizontal: 40,
    fontSize: 10,
    fontFamily: "Helvetica",
    color: "#14212b",
  },
  name: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    textAlign: "center",
    marginBottom: 4,
  },
  contact: {
    textAlign: "center",
    fontSize: 9,
    color: "#4b5c66",
    marginBottom: 4,
  },
  headline: {
    textAlign: "center",
    fontSize: 10,
    fontFamily: "Helvetica-Oblique",
    marginBottom: 14,
  },
  section: {
    marginTop: 10,
    marginBottom: 4,
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    borderBottomWidth: 1,
    borderBottomColor: "#d5dde2",
    paddingBottom: 3,
  },
  body: {
    lineHeight: 1.4,
    marginBottom: 4,
  },
  roleRow: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  role: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
  },
  meta: {
    fontSize: 9,
    color: "#4b5c66",
    marginBottom: 2,
  },
  bullet: {
    marginLeft: 10,
    marginBottom: 2,
    lineHeight: 1.35,
  },
  letterGreeting: {
    marginBottom: 12,
  },
  letterPara: {
    marginBottom: 10,
    lineHeight: 1.5,
  },
});

function ResumeDocument({
  resume,
  template,
}: {
  resume: TailoredResume;
  template: Template;
}) {
  const compact = template === "compact";

  return (
    <Document>
      <Page size="LETTER" style={[styles.page, compact ? { fontSize: 9.5 } : {}]}>
        <Text style={styles.name}>{resume.fullName}</Text>
        <Text style={styles.contact}>
          {[resume.location, resume.email, resume.phone, resume.linkedin]
            .filter(Boolean)
            .join("  ·  ")}
        </Text>
        <Text style={styles.headline}>{resume.headline}</Text>

        <Text style={styles.section}>Summary</Text>
        <Text style={styles.body}>{resume.summary}</Text>

        {resume.skills.length > 0 && (
          <>
            <Text style={styles.section}>Skills</Text>
            <Text style={styles.body}>{resume.skills.join(" · ")}</Text>
          </>
        )}

        {resume.experiences.length > 0 && (
          <>
            <Text style={styles.section}>Experience</Text>
            {resume.experiences.map((exp, index) => (
              <View key={`${exp.company}-${index}`} wrap={false}>
                <View style={styles.roleRow}>
                  <Text style={styles.role}>
                    {exp.role} — {exp.company}
                  </Text>
                  <Text style={styles.meta}>
                    {exp.startDate} – {exp.endDate}
                  </Text>
                </View>
                {exp.location ? <Text style={styles.meta}>{exp.location}</Text> : null}
                {exp.bullets.map((bullet, bulletIndex) => (
                  <Text key={bulletIndex} style={styles.bullet}>
                    • {bullet}
                  </Text>
                ))}
              </View>
            ))}
          </>
        )}

        {resume.education.length > 0 && (
          <>
            <Text style={styles.section}>Education</Text>
            {resume.education.map((edu, index) => (
              <View key={`${edu.school}-${index}`} style={{ marginBottom: 4 }}>
                <Text style={styles.role}>
                  {edu.degree}
                  {edu.field ? ` in ${edu.field}` : ""}
                </Text>
                <Text style={styles.meta}>
                  {edu.school}
                  {edu.location ? ` · ${edu.location}` : ""} · {edu.startDate} –{" "}
                  {edu.endDate}
                </Text>
              </View>
            ))}
          </>
        )}

        {resume.certifications.length > 0 && (
          <>
            <Text style={styles.section}>Certifications</Text>
            {resume.certifications.map((cert, index) => (
              <Text key={`${cert.name}-${index}`} style={styles.body}>
                {cert.name} — {cert.issuer}
                {cert.date ? ` (${cert.date})` : ""}
              </Text>
            ))}
          </>
        )}
      </Page>
    </Document>
  );
}

function CoverLetterDocument({ letter }: { letter: CoverLetter }) {
  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        <Text style={styles.letterGreeting}>{letter.greeting}</Text>
        {letter.paragraphs.map((paragraph, index) => (
          <Text key={index} style={styles.letterPara}>
            {paragraph}
          </Text>
        ))}
        <Text style={{ marginTop: 8 }}>{letter.closing}</Text>
        <Text style={{ marginTop: 4 }}>{letter.signature}</Text>
      </Page>
    </Document>
  );
}

export async function buildResumePdfBlob(
  resume: TailoredResume,
  template: Template = "modern",
): Promise<Blob> {
  return pdf(<ResumeDocument resume={resume} template={template} />).toBlob();
}

export async function buildCoverLetterPdfBlob(letter: CoverLetter): Promise<Blob> {
  return pdf(<CoverLetterDocument letter={letter} />).toBlob();
}
