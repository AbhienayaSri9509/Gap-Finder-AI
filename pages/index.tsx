// pages/index.tsx
import React, { useState } from "react";
import { Upload } from "../components/Upload";
import { Quiz } from "../components/Quiz";
import { Dashboard } from "../components/Dashboard";

interface GapResult {
  topic: string;
  status: "🔴 Weak" | "🟡 Medium" | "🟢 Strong";
  reason: string;
}

// --- Demo login (hardcoded for hackathon demo) ---
const DEMO_USER = "student";
const DEMO_PASS = "demo123";

export default function Home() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [uploadDone, setUploadDone] = useState(false);
  const [gapReport, setGapReport] = useState<GapResult[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [tab, setTab] = useState<"upload" | "quiz" | "dashboard">("upload");

  const login = () => {
    if (username === DEMO_USER && password === DEMO_PASS) {
      setLoggedIn(true);
      setLoginError("");
    } else {
      setLoginError("Invalid credentials. Use: student / demo123");
    }
  };

  if (!loggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
          <div className="text-center mb-6">
            <div className="text-5xl mb-2">🧠</div>
            <h1 className="text-2xl font-bold text-indigo-700">GapFinder AI</h1>
            <p className="text-gray-500 text-sm mt-1">Find what you don&apos;t know</p>
          </div>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && login()}
              className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            {loginError && <p className="text-red-500 text-sm">{loginError}</p>}
            <button
              onClick={login}
              className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 font-semibold"
            >
              Login
            </button>
            <p className="text-xs text-gray-400 text-center">Demo credentials: student / demo123</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-3xl">🧠</span>
          <div>
            <h1 className="text-xl font-bold text-indigo-700">GapFinder AI</h1>
            <p className="text-xs text-gray-400">Personalized exam preparation</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">👤 {DEMO_USER}</span>
          <button
            onClick={() => setLoggedIn(false)}
            className="text-sm text-red-500 hover:underline"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-4xl mx-auto px-4 mt-6">
        <div className="flex gap-2 mb-6">
          {(["upload", "quiz", "dashboard"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg font-medium capitalize transition ${
                tab === t
                  ? "bg-indigo-600 text-white shadow"
                  : "bg-white text-gray-600 hover:bg-indigo-50 border"
              }`}
            >
              {t === "upload" ? "📂 Upload" : t === "quiz" ? "📝 Quiz" : "📊 Dashboard"}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === "upload" && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-xl font-bold mb-4">Upload Study Material</h2>
            <Upload
              onUploadComplete={(files) => {
                if (files.length > 0) {
                  setUploadDone(true);
                  setTab("quiz");
                }
              }}
            />
            {uploadDone && (
              <p className="mt-4 text-green-600 font-medium">
                ✅ Material indexed! Go to the Quiz tab to start your diagnosis.
              </p>
            )}
          </div>
        )}

        {tab === "quiz" && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <Quiz
              onGapReport={(report) => {
                setGapReport(report);
                setAttempt((a) => a + 1);
                setTab("dashboard");
              }}
            />
          </div>
        )}

        {tab === "dashboard" && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <Dashboard gapReport={gapReport} attempt={attempt} />
          </div>
        )}
      </div>

      <footer className="text-center text-xs text-gray-400 py-8 mt-10">
        GapFinder AI — Powered by Groq &amp; Next.js · Built for igebra.ai Hackathon 2026
      </footer>
    </div>
  );
}
