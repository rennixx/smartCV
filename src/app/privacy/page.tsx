export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <article className="prose mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm prose-slate">
        <h1>Privacy Policy</h1>
        <p>Last updated: May 19, 2026</p>
        <p>
          We collect CV-related data you provide (name, contact details, education,
          experience, skills, languages, certificates, and payment proof) to generate
          and export CV documents.
        </p>
        <p>
          We do not sell user data. Data is shared only with service providers needed
          to run the app (hosting, database, storage, and AI processing).
        </p>
        <p>
          Users can request data deletion by contacting support. We target deletion
          within 7 days of a valid request.
        </p>
      </article>
    </main>
  );
}
