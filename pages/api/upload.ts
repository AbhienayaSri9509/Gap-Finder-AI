import type { NextApiRequest, NextApiResponse } from "next";
import formidable from "formidable";
import type { File } from "formidable";
import fs from "fs";
import { vectorStore, extractText } from "../../lib/rag";

export const config = { api: { bodyParser: false } };

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).end("Method Not Allowed");
  }

  const form = formidable({ multiples: true });
  form.parse(req, async (err, _fields, files) => {
    if (err) return res.status(500).json({ error: "File parse error" });

    const uploaded: string[] = [];
    const rawFiles = files.files;
    const fileList: File[] = Array.isArray(rawFiles)
      ? rawFiles
      : rawFiles
      ? [rawFiles as unknown as File]
      : [];

    for (const file of fileList) {
      if (!file) continue;
      const buffer = fs.readFileSync(file.filepath);
      const text = await extractText(buffer, file.originalFilename ?? "unknown");
      vectorStore.addDocument(file.originalFilename ?? "unknown", text);
      uploaded.push(file.originalFilename ?? "unknown");
    }

    res.status(200).json({ success: true, files: uploaded });
  });
}
