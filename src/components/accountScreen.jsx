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

  return (
    <section className="flex w-full max-w-md flex-col gap-6">
      <h1 className="font-serif text-2xl font-bold text-stone-900 md:text-3xl">
        Your account
      </h1>

      <dl className="flex flex-col gap-4 rounded-xl border border-stone-200 p-5 text-[15px]">
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-stone-600">Email</dt>
          <dd className="font-medium break-all text-stone-900">{user.email}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-stone-600">Phone number</dt>
          <dd className="font-medium text-stone-900">{user.phone}</dd>
        </div>
        {memberSince && (
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-stone-600">Member since</dt>
            <dd className="font-medium text-stone-900">{memberSince}</dd>
          </div>
        )}
      </dl>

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
