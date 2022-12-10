import { useState } from "react";
import {
  HiOutlineEye,
  HiOutlineEyeOff,
  HiOutlineLockClosed,
  HiOutlineMail,
} from "react-icons/hi";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

function LoginScreen() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState(() => {
    try {
      const raw = window.sessionStorage.getItem("foodpalace:pendingCheckout");
      if (raw) {
        const parsed = JSON.parse(raw);
        return parsed?.form?.email || "";
      }
    } catch {
      // ignore
    }
    return "";
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!identifier.trim()) {
      nextErrors.identifier = "Enter your email or phone number.";
    }
    if (!password) nextErrors.password = "Enter your password.";
    setErrors(nextErrors);
    setServerError("");
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      await login({ identifier: identifier.trim(), password });
      let hasPending = false;
      try {
        hasPending = Boolean(
          window.sessionStorage.getItem("foodpalace:pendingCheckout"),
        );
      } catch {
        // ignore
      }
      navigate(hasPending ? "/checkout" : "/account");
    } catch (error) {
      setServerError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex w-full max-w-md flex-col gap-6">
      <h1 className="font-serif text-2xl font-bold text-stone-900 md:text-3xl">
        Login to your account
      </h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div>
          <label htmlFor="login-identifier" className="label-text">
            Email or phone number
          </label>
          <div className="relative">
            <HiOutlineMail
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-stone-500"
            />
            <input
              type="text"
              name="identifier"
              id="login-identifier"
              autoComplete="username"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              placeholder="name@gmail.com or 09011838106"
              className="field pl-10"
              aria-invalid={Boolean(errors.identifier)}
              aria-describedby={
                errors.identifier ? "login-identifier-error" : undefined
              }
            />
          </div>
          {errors.identifier && (
            <p
              id="login-identifier-error"
              className="mt-1 text-[13px] text-red-700"
            >
              {errors.identifier}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="login-password" className="label-text">
            Password
          </label>
          <div className="relative">
            <HiOutlineLockClosed
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-stone-500"
            />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              id="login-password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••"
              className="field pr-12 pl-10"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "login-password-error" : undefined
              }
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100"
            >
              {showPassword ? (
                <HiOutlineEyeOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <HiOutlineEye className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password && (
            <p
              id="login-password-error"
              className="mt-1 text-[13px] text-red-700"
            >
              {errors.password}
            </p>
          )}
        </div>

        {serverError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {serverError}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="btn-primary w-full text-base"
        >
          {busy ? "Signing in…" : "Continue"}
        </button>
      </form>

      <p className="text-sm text-stone-600">
        Don&apos;t have an account?{" "}
        <Link
          to="/account"
          className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
        >
          Create an account
        </Link>
      </p>
      <p className="text-sm text-stone-600">
        Just hungry?{" "}
        <Link
          to="/explore"
          className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
        >
          Browse the menu
        </Link>
      </p>
    </section>
  );
}

export default LoginScreen;
