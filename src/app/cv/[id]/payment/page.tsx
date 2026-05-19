"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useState } from "react";

const paymentMethods = ["FastPay", "FIB", "ZainCash", "AsiaHawala", "NassWallet"] as const;

export default function PaymentPage() {
  const params = useParams<{ id: string }>();
  const cvId = params.id;

  const [amountIqd, setAmountIqd] = useState(5000);
  const [method, setMethod] = useState<(typeof paymentMethods)[number]>("FastPay");
  const [transactionId, setTransactionId] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch("/api/payments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cvId,
          amountIqd,
          method,
          transactionId: transactionId || undefined,
          screenshotUrl: screenshotUrl || undefined,
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.message || "Failed to submit payment.");
      }
      setMessage(json.message || "Payment submitted.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Payment failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-slate-900">Submit Payment Proof</h1>
          <Link href={`/cv/${cvId}/preview`} className="text-sm text-slate-800 underline">
            Back to Preview
          </Link>
        </div>

        <div className="mb-6 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <p>Manual payment flow (MVP):</p>
          <p>1. Transfer to one of the listed payment methods.</p>
          <p>2. Enter transaction ID or screenshot URL.</p>
          <p>3. Wait for admin approval before download.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-800">Amount (IQD)</span>
            <input
              type="number"
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              value={amountIqd}
              onChange={(event) => setAmountIqd(Number(event.target.value))}
              min={1000}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-800">Payment method</span>
            <select
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              value={method}
              onChange={(event) => setMethod(event.target.value as (typeof paymentMethods)[number])}
            >
              {paymentMethods.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-800">
              Transaction ID (optional)
            </span>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              value={transactionId}
              onChange={(event) => setTransactionId(event.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-800">
              Screenshot URL (optional)
            </span>
            <input
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              value={screenshotUrl}
              onChange={(event) => setScreenshotUrl(event.target.value)}
              placeholder="https://..."
            />
          </label>

          <button
            className="w-full rounded-md bg-slate-900 px-4 py-3 font-medium text-white disabled:bg-slate-400"
            disabled={loading}
            type="submit"
          >
            {loading ? "Submitting..." : "Submit Payment Proof"}
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}
        {message && (
          <p className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {message}
          </p>
        )}
      </div>
    </main>
  );
}
