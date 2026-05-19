"use client";

import { useEffect, useState } from "react";

type PaymentRow = {
  id: string;
  amountIqd: number;
  method: string;
  transactionId: string | null;
  screenshotUrl: string | null;
  status: "pending" | "approved" | "rejected" | "refunded";
  createdAt: string;
  adminNote: string | null;
  user: {
    fullName: string | null;
    phone: string | null;
    city: string | null;
  };
  cv: {
    id: string;
    status: string;
    isPaid: boolean;
    language: string;
    targetJob: string | null;
  };
};

export default function AdminPaymentsPage() {
  const [adminKey, setAdminKey] = useState("");
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [status, setStatus] = useState<"pending" | "approved" | "rejected">("pending");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<Record<string, string>>({});

  async function loadPayments() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/payments?status=${status}`, {
        headers: { "x-admin-key": adminKey },
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.message || "Failed to load payments.");
      }
      setPayments(json.data as PaymentRow[]);
    } catch (loadError) {
      setPayments([]);
      setError(loadError instanceof Error ? loadError.message : "Failed to load.");
    } finally {
      setLoading(false);
    }
  }

  async function decidePayment(id: string, decision: "approve" | "reject") {
    setError(null);
    try {
      const response = await fetch(`/api/admin/payments/${id}/${decision}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify({
          adminNote: note[id] || undefined,
        }),
      });
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.message || `Failed to ${decision} payment.`);
      }
      await loadPayments();
    } catch (decisionError) {
      setError(decisionError instanceof Error ? decisionError.message : "Action failed.");
    }
  }

  useEffect(() => {
    if (adminKey.trim().length > 0) {
      void loadPayments();
    }
  }, [status]);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-5xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-semibold text-slate-900">Admin Payment Review</h1>
        <p className="mt-2 text-sm text-slate-800">
          Use your admin key. Default local key is <code>admin123</code> unless
          changed in <code>ADMIN_KEY</code>.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            className="rounded-md border border-slate-300 px-3 py-2 sm:col-span-2"
            placeholder="Admin key"
            value={adminKey}
            onChange={(event) => setAdminKey(event.target.value)}
          />
          <button
            className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white"
            onClick={() => void loadPayments()}
            type="button"
          >
            Load Payments
          </button>
        </div>

        <div className="mt-4 flex gap-2">
          {(["pending", "approved", "rejected"] as const).map((item) => (
            <button
              key={item}
              className={`rounded-md px-3 py-2 text-sm ${
                status === item
                  ? "bg-slate-900 text-white"
                  : "border border-slate-300 text-slate-800"
              }`}
              onClick={() => setStatus(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}

        {loading && <p className="mt-4 text-sm text-slate-800">Loading payments...</p>}

        {!loading && payments.length === 0 && adminKey && (
          <p className="mt-4 text-sm text-slate-800">No payments found for this status.</p>
        )}

        <div className="mt-6 space-y-4">
          {payments.map((payment) => (
            <article key={payment.id} className="rounded-md border border-slate-200 p-4">
              <p className="text-sm text-slate-800">
                <span className="font-medium">Payment:</span> {payment.id}
              </p>
              <p className="text-sm text-slate-800">
                <span className="font-medium">User:</span> {payment.user.fullName || "-"} |{" "}
                {payment.user.phone || "-"} | {payment.user.city || "-"}
              </p>
              <p className="text-sm text-slate-800">
                <span className="font-medium">CV:</span> {payment.cv.id} | status{" "}
                {payment.cv.status} | paid {payment.cv.isPaid ? "yes" : "no"}
              </p>
              <p className="text-sm text-slate-800">
                <span className="font-medium">Method:</span> {payment.method} |{" "}
                {payment.amountIqd} IQD | Tx: {payment.transactionId || "-"}
              </p>
              {payment.screenshotUrl && (
                <a
                  href={payment.screenshotUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-blue-700 underline"
                >
                  Open screenshot proof
                </a>
              )}

              <textarea
                className="mt-3 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                placeholder="Admin note (optional)"
                value={note[payment.id] || ""}
                onChange={(event) =>
                  setNote((current) => ({ ...current, [payment.id]: event.target.value }))
                }
              />

              <div className="mt-3 flex gap-2">
                <button
                  className="rounded-md bg-emerald-700 px-3 py-2 text-sm text-white"
                  onClick={() => void decidePayment(payment.id, "approve")}
                  type="button"
                >
                  Approve
                </button>
                <button
                  className="rounded-md bg-rose-700 px-3 py-2 text-sm text-white"
                  onClick={() => void decidePayment(payment.id, "reject")}
                  type="button"
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
