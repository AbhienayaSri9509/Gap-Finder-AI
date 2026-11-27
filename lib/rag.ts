// lib/rag.ts
// RAG helper: text extraction, in-memory vector store, Groq call

/** Minimal document type */
export interface Doc {
  id: string;
  content: string;
}

/** ------------------------------------------------------------------ */
/* In-memory vector store (keyword search)                              */
/* Replace with Upstash Vector / Pinecone for production                */
/** ------------------------------------------------------------------ */
class SimpleVectorStore {
  private docs: Doc[] = [];

  addDocument(id: string, content: string) {
    // Replace existing doc with same id
    this.docs = this.docs.filter((d) => d.id !== id);
    this.docs.push({ id, content });
  }

  async retrieve(query: string, topK = 5): Promise<Doc[]> {
    const words = query.toLowerCase().split(/\s+/);
    const scored = this.docs.map((d) => {
      const lower = d.content.toLowerCase();
      const score = words.reduce((acc, w) => acc + (lower.split(w).length - 1), 0);
      return { doc: d, score };
    });
    return scored
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map((s) => s.doc);
  }

  listAll(): Doc[] {
    return this.docs;
  }

  topicMap(): string[] {
    // Very naive topic extraction: take the first line of each doc as a "topic"
    return this.docs.map((d) => {
      const firstLine = d.content.split("\n").find((l) => l.trim().length > 0) ?? d.id;
      return `${d.id}: ${firstLine.slice(0, 80)}`;
    });
  }
}

export const vectorStore = new SimpleVectorStore();

/** ------------------------------------------------------------------ */
/* Text extraction                                                       */
/** ------------------------------------------------------------------ */
export async function extractText(buffer: Buffer, filename: string): Promise<string> {
  if (filename.toLowerCase().endsWith(".pdf")) {
    // Dynamic import to avoid issues in some environments
    const pdfParse = (await import("pdf-parse")).default;
    const data = await pdfParse(buffer);
    return data.text;
  }
  // Plain text / markdown / other
  return buffer.toString("utf-8");
}
