// components/Upload.tsx
import React, { useState, useCallback } from "react";

interface UploadProps {
  onUploadComplete: (filenames: string[]) => void;
}

export const Upload: React.FC<UploadProps> = ({ onUploadComplete }) => {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState<string[]>([]);
  const [error, setError] = useState("");

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      setUploading(true);
      setError("");

      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append("files", f));

      try {
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        const data = await res.json();
        if (data.success) {
          setUploaded((prev) => [...prev, ...data.files]);
          onUploadComplete(data.files);
        } else {
          setError("Upload failed.");
        }
      } catch {
        setError("Upload failed. Make sure the server is running.");
      } finally {
        setUploading(false);
      }
    },
    [onUploadComplete]
  );

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}
      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
        dragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400"
      }`}
    >
      <input
        type="file"
        multiple
        accept=".pdf,.txt,.md"
        className="hidden"
        id="file-input"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <label htmlFor="file-input" className="cursor-pointer">
        <div className="text-4xl mb-2">📂</div>
        <p className="text-gray-600 font-medium">
          {uploading ? "Uploading…" : "Drag & drop or click to upload Syllabus, Notes, Past Papers"}
        </p>
        <p className="text-sm text-gray-400 mt-1">Supports PDF, TXT, MD</p>
      </label>

      {error && <p className="text-red-500 mt-2">{error}</p>}

      {uploaded.length > 0 && (
        <div className="mt-4 text-left">
          <p className="font-semibold text-green-700">✅ Uploaded:</p>
          <ul className="list-disc list-inside text-sm text-gray-700">
            {uploaded.map((f, i) => <li key={i}>{f}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
};
