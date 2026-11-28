export default function Loading() {
  return (
    <div className="page-loader">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="" className="page-loader-logo" />
      <div className="spinner" />
      <p>Loading…</p>
    </div>
  );
}
