import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-start justify-center px-6 py-16 sm:px-10">
        <p className="mb-4 rounded-full bg-emerald-100 px-4 py-1 text-sm font-medium text-emerald-800">
          KariCV MVP
        </p>
        <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
          Create a professional Kurdish, Arabic, or English CV in minutes.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-800">
          We are building the first MVP flow now: guest mode CV creation, AI
          support, template preview, and manual payment approval for final PDF
          download.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/cv/new"
            className="rounded-lg bg-slate-900 px-6 py-3 text-white transition hover:bg-slate-700"
          >
            Create My CV
          </Link>
          <Link
            href="/admin/payments"
            className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-slate-800 transition hover:border-slate-500"
          >
            Admin Payments
          </Link>
        </div>
        <div className="mt-6 flex gap-4 text-sm text-slate-800">
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>
          <Link href="/terms" className="underline">
            Terms of Service
          </Link>
        </div>
      </section>
    </main>
  );
}
