import { useEffect, useState } from "react";
import {
  HiOutlineEye,
  HiOutlineEyeOff,
  HiOutlineLockClosed,
  HiOutlineMail,
  HiOutlinePhone,
} from "react-icons/hi";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

function SignUpScreen() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => {
    let email = "";
    let phone = "";
    try {
      const raw = window.sessionStorage.getItem("foodpalace:pendingCheckout");
      if (raw) {
        const parsed = JSON.parse(raw);
        email = parsed?.form?.email || "";
        phone = parsed?.form?.phone || "";
      }
    } catch {
      // ignore
    }
    return {
      email,
      phone,
      password: "",
      confirmPassword: "",
      agree: false,
    };
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!/^(\+?234|0)[789][01]\d{8}$/.test(form.phone.replace(/[\s-]/g, ""))) {
      nextErrors.phone = "Enter a valid Nigerian phone number.";
    }
    if (form.password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    if (!form.agree) {
      nextErrors.agree = "Please accept the terms to continue.";
    }
    setErrors(nextErrors);
    setServerError("");
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      const result = await register({
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      if (result.needsVerification) {
        setVerificationSent(true);
        return;
      }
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
      if (error.details && Object.keys(error.details).length > 0) {
        setErrors((current) => ({ ...current, ...error.details }));
      }
      setServerError(error.message);
    } finally {
      setBusy(false);
    }
  }

  const eyeButton = (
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
  );

  if (verificationSent) {
    return (
      <section className="flex w-full max-w-md flex-col gap-6">
        <h1 className="font-serif text-2xl font-bold text-stone-900 md:text-3xl">
          Check your email
        </h1>
        <p className="text-[15px] leading-relaxed text-stone-600">
          We sent a verification link to {form.email}. Open it to activate your
          account, then sign in.
        </p>
        <Link to="/login" className="btn-primary w-full text-base">
          Go to login
        </Link>
      </section>
    );
  }

  return (
    <section className="flex w-full max-w-md flex-col gap-6">
      <h1 className="font-serif text-2xl font-bold text-stone-900 md:text-3xl">
        Create your account
      </h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <div>
          <label htmlFor="signup-email" className="label-text">
            Email
          </label>
          <div className="relative">
            <HiOutlineMail
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-stone-500"
            />
            <input
              type="email"
              name="email"
              id="signup-email"
              autoComplete="email"
              value={form.email}
              onChange={updateField}
              placeholder="name@gmail.com"
              className="field pl-10"
              aria-invalid={Boolean(errors.email)}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-[13px] text-red-700">{errors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="signup-phone" className="label-text">
            Phone number
          </label>
          <div className="relative">
            <HiOutlinePhone
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-stone-500"
            />
            <input
              type="tel"
              name="phone"
              id="signup-phone"
              inputMode="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={updateField}
              placeholder="09011838106"
              className="field pl-10"
              aria-invalid={Boolean(errors.phone)}
            />
          </div>
          {errors.phone && (
            <p className="mt-1 text-[13px] text-red-700">{errors.phone}</p>
          )}
        </div>

        <div>
          <label htmlFor="signup-password" className="label-text">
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
              id="signup-password"
              autoComplete="new-password"
              value={form.password}
              onChange={updateField}
              placeholder="At least 6 characters"
              className="field pr-12 pl-10"
              aria-invalid={Boolean(errors.password)}
            />
            {eyeButton}
          </div>
          {errors.password && (
            <p className="mt-1 text-[13px] text-red-700">{errors.password}</p>
          )}
        </div>

        <div>
          <label htmlFor="signup-confirm-password" className="label-text">
            Confirm password
          </label>
          <div className="relative">
            <HiOutlineLockClosed
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-stone-500"
            />
            <input
              type={showPassword ? "text" : "password"}
              name="confirmPassword"
              id="signup-confirm-password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={updateField}
              placeholder="Repeat your password"
              className="field pr-12 pl-10"
              aria-invalid={Boolean(errors.confirmPassword)}
            />
            {eyeButton}
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-[13px] text-red-700">
              {errors.confirmPassword}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              id="signup-terms"
              name="agree"
              checked={form.agree}
              onChange={updateField}
              className="mt-1 h-4 w-4 accent-brand-600"
              aria-invalid={Boolean(errors.agree)}
            />
            <label htmlFor="signup-terms" className="text-sm text-stone-700">
              I agree to the Terms &amp; Conditions and Privacy Policy.
            </label>
          </div>
          {errors.agree && (
            <p className="mt-1 text-[13px] text-red-700">{errors.agree}</p>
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
          {busy ? "Creating account…" : "Continue"}
        </button>
      </form>

      <p className="text-sm text-stone-600">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
        >
          Login
        </Link>
      </p>
    </section>
  );
}

export default SignUpScreen;
