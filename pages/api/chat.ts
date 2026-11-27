import type { NextApiRequest, NextApiResponse } from "next";
import Groq from "groq-sdk";
import { vectorStore } from "../../lib/rag";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end("Method Not Allowed");
  }

  const { prompt, mode } = req.body;
  if (!prompt) return res.status(400).json({ error: "Missing prompt" });

  // Retrieve relevant docs from in-memory vector store
  const contextDocs = await vectorStore.retrieve(prompt, 5);
  const context = contextDocs.length
    ? contextDocs.map((d) => `[${d.id}]: ${d.content.slice(0, 800)}`).join("\n---\n")
    : "No uploaded material found. Please upload study material first.";

  let systemPrompt = "";

  if (mode === "quiz") {
    systemPrompt = `You are a diagnostic quiz generator for students.
Using ONLY the context below (from the student's uploaded material), generate 3 multiple-choice questions.
Each question must:
- Be grounded in the context (not general knowledge)
- Include 4 options (A, B, C, D)
- Indicate the correct answer
- Include a citation (e.g., "Source: [filename]")

Format as JSON array: [{"id":"q1","question":"...","options":{"A":"...","B":"...","C":"...","D":"..."},"answer":"A","citation":"..."}]

Context:
${context}`;
  } else if (mode === "evaluate") {
    systemPrompt = `You are an answer evaluator for students.
Using ONLY the context below, evaluate the student's answer.
Say if it is correct or incorrect, explain why (citing the source section), and give a brief correct explanation.

Context:
${context}`;
  } else if (mode === "explain") {
    systemPrompt = `You are a study assistant. Answer ONLY using the context below (the student's uploaded material).
Do NOT use outside knowledge. If the answer isn't in the context, say "This topic is not covered in your uploaded material."
Always cite which file/section you used.

Context:
${context}`;
  } else if (mode === "plan") {
    systemPrompt = `You are a revision planner. Based on the gap report and context below, create a prioritized revision plan.
Format: list of topics ordered by urgency (🔴 Weak first), with estimated study time and key points to review.

Context:
${context}`;
  } else {
    systemPrompt = `You are a helpful study assistant. Use only the context below to answer.
Context:
${context}`;
  }

  const completion = await groq.chat.completions.create({
    model: "llama3-70b-8192",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: prompt },
    ],
    temperature: 0.3,
    max_tokens: 2048,
  });

  const answer = completion.choices[0]?.message?.content ?? "";
  res.status(200).json({ answer, citations: contextDocs.map((d) => d.id) });
}
