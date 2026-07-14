import OpenAI from "openai";
import { demoGenerate } from "@/lib/demo-generate";
import { generationResultSchema, type GenerationResult } from "@/lib/generation-schema";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/prompt";
import type { JobInput, Profile } from "@/lib/types";

export async function generateTailoredDocuments(
  profile: Profile,
  job: JobInput,
): Promise<{ result: GenerationResult; mode: "openai" | "demo" }> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return { result: demoGenerate(profile, job), mode: "demo" };
  }

  const client = new OpenAI({ apiKey });
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const completion = await client.chat.completions.create({
    model,
    temperature: 0.4,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: buildSystemPrompt(job.options) },
      { role: "user", content: buildUserPrompt(profile, job) },
    ],
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI returned an empty response.");
  }

  const parsed = generationResultSchema.parse(JSON.parse(content));
  return { result: parsed, mode: "openai" };
}
