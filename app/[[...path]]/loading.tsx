export default function Loading() {
  return (
    <main className="wrap inner" aria-busy="true">
      <small role="status">Elegence · Loading</small>
      <div className="skeleton" />
    </main>
  );
}
