// components/Quiz.tsx
import React, { useState } from "react";

interface QuizQuestion {
  id: string;
  question: string;
  options: { A: string; B: string; C: string; D: string };
  answer: string;
  citation: string;
}

interface GapResult {
  topic: string;
  status: "🔴 Weak" | "🟡 Medium" | "🟢 Strong";
  reason: string;
}

interface QuizProps {
  onGapReport: (report: GapResult[]) => void;
}

export const Quiz: React.FC<QuizProps> = ({ onGapReport }) => {
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluations, setEvaluations] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [generating, setGenerating] = useState(false);

  const generateQuiz = async () => {
    setGenerating(true);
    setSubmitted(false);
    setAnswers({});
    setEvaluations({});
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "Generate a diagnostic quiz from the uploaded study material.", mode: "quiz" }),
      });
      const data = await res.json();
      // Try to parse JSON from the answer
      const match = data.answer.match(/\[[\s\S]*\]/);
      if (match) {
        const qs: QuizQuestion[] = JSON.parse(match[0]);
        setQuestions(qs);
      } else {
        // Fallback: show raw text
        setQuestions([{ id: "q1", question: data.answer, options: { A: "", B: "", C: "", D: "" }, answer: "", citation: "" }]);
      }
    } catch {
      alert("Failed to generate quiz. Please upload material first.");
    } finally {
      setGenerating(false);
    }
  };

  const submitAnswers = async () => {
    setLoading(true);
    const evals: Record<string, string> = {};
    const gapResults: GapResult[] = [];

    for (const q of questions) {
      const userAns = answers[q.id] ?? "No answer";
      const prompt = `Question: ${q.question}\nCorrect Answer: ${q.answer}\nStudent Answer: ${userAns}\nEvaluate the student's answer.`;
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, mode: "evaluate" }),
      });
      const data = await res.json();
      evals[q.id] = data.answer;

      const isCorrect = userAns.trim().toUpperCase() === q.answer.trim().toUpperCase();
      gapResults.push({
        topic: q.question.slice(0, 60),
        status: isCorrect ? "🟢 Strong" : "🔴 Weak",
        reason: data.answer.slice(0, 120),
      });
    }

    setEvaluations(evals);
    setSubmitted(true);
    onGapReport(gapResults);
    setLoading(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">📝 Diagnostic Quiz</h2>
        <button
          onClick={generateQuiz}
          disabled={generating}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
        >
          {generating ? "Generating…" : "Generate Quiz from Material"}
        </button>
      </div>

      {questions.length === 0 && (
        <p className="text-gray-500">Upload your material and click "Generate Quiz" to start.</p>
      )}

      {questions.map((q) => (
        <div key={q.id} className="bg-white border rounded-xl p-4 mb-4 shadow-sm">
          <p className="font-semibold mb-1">
            {q.question}{" "}
            {q.citation && <span className="text-xs text-gray-400">({q.citation})</span>}
          </p>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {(["A", "B", "C", "D"] as const).map((opt) =>
              q.options[opt] ? (
                <label
                  key={opt}
                  className={`flex items-center gap-2 border rounded-lg p-2 cursor-pointer text-sm transition ${
                    answers[q.id] === opt ? "bg-indigo-100 border-indigo-500" : "hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name={q.id}
                    value={opt}
                    checked={answers[q.id] === opt}
                    onChange={() => setAnswers({ ...answers, [q.id]: opt })}
                    className="accent-indigo-600"
                    disabled={submitted}
                  />
                  <span className="font-medium">{opt}.</span> {q.options[opt]}
                </label>
              ) : null
            )}
          </div>

          {submitted && evaluations[q.id] && (
            <div className="mt-3 bg-gray-50 border-l-4 border-indigo-400 p-3 text-sm text-gray-700 rounded">
              <strong>Evaluation:</strong> {evaluations[q.id]}
            </div>
          )}
        </div>
      ))}

      {questions.length > 0 && !submitted && (
        <button
          onClick={submitAnswers}
          disabled={loading}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? "Evaluating…" : "Submit Answers"}
        </button>
      )}
    </div>
  );
};
