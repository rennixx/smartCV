"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type DownloadState = {
  cvId: string;
  status: string;
  pdfUrl: string | null;
};

export default function DownloadPage() {
  const params = useParams<{ id: string }>();
  const cvId = params.id;
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [state, setState] = useState<DownloadState | null>(null);

  async function loadStatus() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/cv/${cvId}/download`);
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.message || "Download is not available yet.");
      }
      setState(json.data as DownloadState);
    } catch (loadError) {
      setState(null);
      setError(loadError instanceof Error ? loadError.message : "Failed to load.");
    } finally {
      setLoading(false);
    }
  }

  async function generatePdf() {
    setGenerating(true);
    setError(null);
    try {
      const response = await fetch(`/api/cv/${cvId}/export-pdf`, { method: "POST" });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.message || "Failed to generate PDF.");
      }
      setState((current) =>
        current
          ? { ...current, status: "exported", pdfUrl: json.data.pdfUrl as string }
          : current,
      );
    } catch (generateError) {
      setError(
        generateError instanceof Error ? generateError.message : "PDF generation failed.",
      );
    } finally {
      setGenerating(false);
    }
  }

  useEffect(() => {
    void loadStatus();
  }, [cvId]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-slate-900">Download CV</h1>
          <Link href={`/cv/${cvId}/preview`} className="text-sm text-slate-800 underline">
            Back to Preview
          </Link>
        </div>

        {loading && <p className="text-sm text-slate-800">Checking payment status...</p>}

        {!loading && error && (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <p>{error}</p>
            <p className="mt-2">
              If you already paid, submit proof at{" "}
              <Link href={`/cv/${cvId}/payment`} className="underline">
                payment page
              </Link>
              .
            </p>
          </div>
        )}

        {!loading && state && (
          <div className="space-y-4">
            <p className="text-sm text-slate-800">Status: {state.status}</p>

            {!state.pdfUrl && (
              <button
                className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:bg-slate-400"
                onClick={generatePdf}
                disabled={generating}
                type="button"
              >
                {generating ? "Generating PDF..." : "Generate PDF"}
              </button>
            )}

            {state.pdfUrl && (
              <a
                href={state.pdfUrl}
                className="inline-block rounded-md bg-emerald-700 px-4 py-2 text-sm text-white"
                target="_blank"
                rel="noreferrer"
              >
                Open PDF
              </a>
            )}

            <button
              className="block rounded-md border border-slate-300 px-3 py-2 text-sm"
              type="button"
              onClick={() => void loadStatus()}
            >
              Refresh Status
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
