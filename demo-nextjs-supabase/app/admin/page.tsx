// ⚠️ Protected only by proxy.ts, which trusts the same client-controlled cookie.
export default function AdminPage() {
  return (
    <main>
      <h1>Admin</h1>
      <p>Users are loaded from /api/admin/users.</p>
    </main>
  );
}
