// components/Dashboard.tsx
import React, { useState } from "react";

interface GapResult {
  topic: string;
  status: "🔴 Weak" | "🟡 Medium" | "🟢 Strong";
  reason: string;
}

interface DashboardProps {
  gapReport: GapResult[];
  attempt: number;
}

export const Dashboard: React.FC<DashboardProps> = ({ gapReport, attempt }) => {
  const [plan, setPlan] = useState("");
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [chat, setChat] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const weak = gapReport.filter((g) => g.status === "🔴 Weak");
  const medium = gapReport.filter((g) => g.status === "🟡 Medium");
  const strong = gapReport.filter((g) => g.status === "🟢 Strong");

  const generatePlan = async () => {
    setLoadingPlan(true);
    const summary = gapReport.map((g) => `${g.status} - ${g.topic}: ${g.reason}`).join("\n");
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: `Student gap report:\n${summary}\n\nCreate a personalized revision plan.`,
        mode: "plan",
      }),
    });
    const data = await res.json();
    setPlan(data.answer);
    setLoadingPlan(false);
  };

  const askChat = async () => {
    if (!chatInput.trim()) return;
    setChatLoading(true);
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: chatInput, mode: "explain" }),
    });
    const data = await res.json();
    setChat((prev) => `${prev}\n\n👤 You: ${chatInput}\n\n🤖 AI: ${data.answer}\n📌 Sources: ${data.citations.join(", ") || "N/A"}`);
    setChatInput("");
    setChatLoading(false);
  };

  return (
    <div className="space-y-8">
      {/* Gap Report */}
      <div>
        <h2 className="text-2xl font-bold mb-3">📊 Gap Report {attempt > 0 && `(Attempt ${attempt})`}</h2>
        {gapReport.length === 0 ? (
          <p className="text-gray-500">Complete the quiz to see your gap report here.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { label: "🔴 Weak Topics", items: weak, bg: "bg-red-50 border-red-200" },
              { label: "🟡 Medium Topics", items: medium, bg: "bg-yellow-50 border-yellow-200" },
              { label: "🟢 Strong Topics", items: strong, bg: "bg-green-50 border-green-200" },
            ].map(({ label, items, bg }) => (
              <div key={label} className={`border rounded-xl p-4 ${bg}`}>
                <h3 className="font-semibold mb-2">{label}</h3>
                {items.length === 0 ? (
                  <p className="text-sm text-gray-500">None</p>
                ) : (
                  <ul className="space-y-2">
                    {items.map((g, i) => (
                      <li key={i} className="text-sm">
                        <strong>{g.topic}</strong>
                        <br />
                        <span className="text-gray-600">{g.reason}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Revision Plan */}
      {gapReport.length > 0 && (
        <div>
          <div className="flex items-center gap-4 mb-3">
            <h2 className="text-2xl font-bold">📅 Personalized Revision Plan</h2>
            <button
              onClick={generatePlan}
              disabled={loadingPlan}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 text-sm"
            >
              {loadingPlan ? "Generating…" : "Generate Plan"}
            </button>
          </div>
          {plan && (
            <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 whitespace-pre-wrap text-sm text-gray-800">
              {plan}
            </div>
          )}
        </div>
      )}

      {/* Explain This Topic Chat */}
      <div>
        <h2 className="text-2xl font-bold mb-3">💬 Explain This Topic (from your material)</h2>
        <div className="bg-gray-50 border rounded-xl p-4 min-h-[120px] whitespace-pre-wrap text-sm text-gray-700 mb-3">
          {chat || "Ask anything — answers come only from your uploaded material."}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && askChat()}
            placeholder="e.g. Explain the light reaction of photosynthesis"
            className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <button
            onClick={askChat}
            disabled={chatLoading}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 text-sm"
          >
            {chatLoading ? "…" : "Ask"}
          </button>
        </div>
      </div>
    </div>
  );
};
