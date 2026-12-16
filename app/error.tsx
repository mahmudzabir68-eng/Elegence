"use client";
export default function ErrorPage() {
  return (
    <main className="wrap inner">
      <h1>We couldn’t load this page</h1>
      <p>Check your connection and try again.</p>
      <button className="cta" onClick={() => window.location.reload()}>
        Try again
      </button>
    </main>
  );
}
