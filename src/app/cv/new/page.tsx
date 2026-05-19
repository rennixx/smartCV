"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type CreateResponse = {
  message: string;
  data?: {
    userId: string;
    cvId: string;
    status: string;
    language: "ku" | "en" | "ar";
  };
};

export default function NewCvPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [language, setLanguage] = useState<"ku" | "en" | "ar">("ku");
  const [targetJob, setTargetJob] = useState("");
  const [templateSlug, setTemplateSlug] = useState("fresh-graduate");
  const [cvGoal, setCvGoal] = useState("first_cv");
  const [writingStyle, setWritingStyle] = useState("professional");
  const [summaryStyle, setSummaryStyle] = useState("concise");
  const [priorityFocus, setPriorityFocus] = useState("");
  const [customInstructions, setCustomInstructions] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreateResponse["data"] | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setCreated(null);

    try {
      const response = await fetch("/api/cv/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: { fullName, phone, email: email || undefined, city: city || undefined },
          language,
          targetJob: targetJob || undefined,
          templateSlug,
          preferences: {
            cvGoal,
            writingStyle,
            summaryStyle,
            priorityFocus: priorityFocus || undefined,
            customInstructions: customInstructions || undefined,
          },
        }),
      });

      const json = (await response.json()) as CreateResponse;
      if (!response.ok || !json.data) {
        setError(json.message || "Failed to create CV draft.");
        return;
      }

      setCreated(json.data);
      router.push(`/cv/${json.data.cvId}/edit`);
    } catch {
      setError("Network error while creating CV draft.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-semibold text-slate-900">Create CV Draft</h1>
        <p className="mt-2 text-sm text-slate-800">
          CV output is always English. Choose your interface language for guidance.
        </p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-800">Full name</span>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-slate-300 focus:ring"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-800">Phone number</span>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-slate-300 focus:ring"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-800">Email (optional)</span>
              <input
                type="email"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-slate-300 focus:ring"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-800">City (optional)</span>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-slate-300 focus:ring"
                value={city}
                onChange={(event) => setCity(event.target.value)}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-800">
                Interface language
              </span>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-slate-300 focus:ring"
                value={language}
                onChange={(event) => setLanguage(event.target.value as "ku" | "en" | "ar")}
              >
                <option value="ku">Kurdish (Sorani)</option>
                <option value="en">English</option>
                <option value="ar">Arabic</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-800">Template</span>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-slate-300 focus:ring"
                value={templateSlug}
                onChange={(event) => setTemplateSlug(event.target.value)}
              >
                <option value="fresh-graduate">Fresh Graduate</option>
                <option value="professional">Professional</option>
                <option value="skilled-worker">Skilled Worker</option>
              </select>
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-800">Target job (optional)</span>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-slate-300 focus:ring"
              value={targetJob}
              onChange={(event) => setTargetJob(event.target.value)}
              placeholder="Receptionist, Cashier, Sales Associate..."
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-800">CV Goal</span>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-slate-300 focus:ring"
                value={cvGoal}
                onChange={(event) => setCvGoal(event.target.value)}
              >
                <option value="first_cv">First CV</option>
                <option value="improve_cv">Improve Existing CV</option>
                <option value="job_specific_cv">Job-Specific CV</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-800">Writing style</span>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-slate-300 focus:ring"
                value={writingStyle}
                onChange={(event) => setWritingStyle(event.target.value)}
              >
                <option value="professional">Professional</option>
                <option value="simple">Simple & clear</option>
                <option value="confident">Confident</option>
                <option value="formal">Formal</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-800">Summary style</span>
              <select
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-slate-300 focus:ring"
                value={summaryStyle}
                onChange={(event) => setSummaryStyle(event.target.value)}
              >
                <option value="concise">Concise</option>
                <option value="balanced">Balanced</option>
                <option value="detailed">Detailed</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-800">
                Priority focus
              </span>
              <input
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-slate-300 focus:ring"
                value={priorityFocus}
                onChange={(event) => setPriorityFocus(event.target.value)}
                placeholder="Customer service, sales, leadership..."
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-800">
              Custom instructions (optional)
            </span>
            <textarea
              className="min-h-24 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none ring-slate-300 focus:ring"
              value={customInstructions}
              onChange={(event) => setCustomInstructions(event.target.value)}
              placeholder="Describe how you want your CV to sound and what to emphasize."
            />
          </label>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full rounded-md bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {isSaving ? "Creating draft..." : "Create CV Draft"}
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}

        {created && (
          <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <p className="font-medium">Draft created successfully.</p>
            <p className="mt-1">CV ID: {created.cvId}</p>
            <p>Status: {created.status}</p>
          </div>
        )}
      </div>
    </main>
  );
}
