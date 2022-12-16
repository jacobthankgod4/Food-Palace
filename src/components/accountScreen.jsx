import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

function AccountScreen() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await logout();
    navigate("/");
  }

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-NG", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  const initial = (user.email || "?").charAt(0).toUpperCase();

  return (
    <section className="flex w-full max-w-md flex-col gap-6">
      <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="bg-gradient-to-br from-brand-600 to-brand-700 px-6 py-8 text-white">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-2xl font-bold backdrop-blur">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="text-sm text-white/80">Welcome back</p>
              <p className="truncate text-lg font-semibold">{user.email}</p>
            </div>
          </div>
        </div>

        <dl className="flex flex-col gap-4 p-6 text-[15px]">
          <div className="flex items-center justify-between gap-4 border-b border-stone-100 pb-4">
            <dt className="text-sm text-stone-500">Email</dt>
            <dd className="font-medium break-all text-stone-900">{user.email}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-b border-stone-100 pb-4">
            <dt className="text-sm text-stone-500">Phone number</dt>
            <dd className="font-medium text-stone-900">{user.phone || "—"}</dd>
          </div>
          {memberSince && (
            <div className="flex items-center justify-between gap-4">
              <dt className="text-sm text-stone-500">Member since</dt>
              <dd className="font-medium text-stone-900">{memberSince}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link to="/explore" className="btn-primary">
          Browse the menu
        </Link>
        <button type="button" onClick={handleSignOut} className="btn-outline">
          Sign out
        </button>
      </div>
    </section>
  );
}

export default AccountScreen;