import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/cartContext";
import { useAuth } from "../context/authContext";
import { formatNaira } from "../lib/money";

const PENDING_CHECKOUT_KEY = "foodpalace:pendingCheckout";

function readPendingCheckout() {
  try {
    const raw = window.sessionStorage.getItem(PENDING_CHECKOUT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writePendingCheckout(form) {
  try {
    window.sessionStorage.setItem(
      PENDING_CHECKOUT_KEY,
      JSON.stringify({ form, savedAt: Date.now() }),
    );
  } catch {
    // ignore
  }
}

export function clearPendingCheckout() {
  try {
    window.sessionStorage.removeItem(PENDING_CHECKOUT_KEY);
  } catch {
    // ignore
  }
}

const initialForm = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  deliveryInstructions: "",
  preparationNotes: "",
};

function validate(form) {
  const errors = {};
  if (form.fullName.trim().length < 3) {
    errors.fullName = "Enter your full name.";
  }
  if (!/^(\+?234|0)[789][01]\d{8}$/.test(form.phone.replace(/[\s-]/g, ""))) {
    errors.phone = "Enter a valid Nigerian phone number.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (form.address.trim().length < 10) {
    errors.address = "Enter a complete delivery address.";
  }
  return errors;
}

export default function Checkout() {
  const { items, subtotal, deliveryFee, total } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => {
    const pending = readPendingCheckout();
    if (pending?.form) {
      return { ...initialForm, ...pending.form };
    }
    return {
      ...initialForm,
      email: user?.email ?? "",
      phone: user?.phone ?? "",
    };
  });
  const [restoredPending] = useState(() => Boolean(readPendingCheckout()?.form));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    if (!user) {
      writePendingCheckout(form);
      navigate("/account");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          items: items.map((item) => ({
            slug: item.slug,
            quantity: item.quantity,
          })),
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          payload.message ||
            "We could not start your payment. Please try again.",
        );
      }

      if (payload.authorizationUrl) {
        clearPendingCheckout();
        // The cart is cleared only after a verified payment, so a failed or
        // abandoned payment does not lose the customer's basket.
        window.location.href = payload.authorizationUrl;
        return;
      }

      clearPendingCheckout();
      navigate(`/order-confirmation?reference=${payload.reference}`);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <section className="page-wrap flex flex-col items-start gap-5 py-12 md:py-16">
        <h1 className="font-serif text-3xl font-bold text-stone-900 md:text-4xl">
          Checkout
        </h1>
        <p className="text-stone-600">
          Your cart is empty, so there is nothing to pay for yet.
        </p>
        <Link to="/explore" className="btn-primary">
          Browse the menu
        </Link>
      </section>
    );
  }

  return (
    <section className="page-wrap flex flex-col gap-8 py-10 md:py-14">
      <h1 className="font-serif text-3xl font-bold text-stone-900 md:text-4xl">
        Checkout
      </h1>
      {restoredPending && !user && (
        <p className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-stone-700">
          We saved your checkout details. Please sign in or create an account to
          continue, then complete your payment here.
        </p>
      )}
      <div className="flex flex-col gap-10 md:flex-row md:items-start md:gap-12">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 md:flex-1">
          <div>
            <label htmlFor="fullName" className="label-text">
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              autoComplete="name"
              value={form.fullName}
              onChange={updateField}
              placeholder="Chuks Okonkwo"
              className="field"
              aria-invalid={Boolean(errors.fullName)}
            />
            {errors.fullName && (
              <p className="mt-1 text-[13px] text-red-700">{errors.fullName}</p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="label-text">
              Phone number
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={updateField}
              placeholder="09011838106"
              className="field"
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && (
              <p className="mt-1 text-[13px] text-red-700">{errors.phone}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="label-text">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={updateField}
              placeholder="chuks@example.com"
              className="field"
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && (
              <p className="mt-1 text-[13px] text-red-700">{errors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="address" className="label-text">
              Delivery address
            </label>
            <textarea
              id="address"
              name="address"
              autoComplete="street-address"
              value={form.address}
              onChange={updateField}
              rows={3}
              placeholder="12 Taste Boulevard, Lekki Phase 1, Lagos"
              className="field-area"
              aria-invalid={Boolean(errors.address)}
            />
            {errors.address && (
              <p className="mt-1 text-[13px] text-red-700">{errors.address}</p>
            )}
          </div>

          <div>
            <label htmlFor="deliveryInstructions" className="label-text">
              Delivery instructions
            </label>
            <input
              id="deliveryInstructions"
              name="deliveryInstructions"
              value={form.deliveryInstructions}
              onChange={updateField}
              placeholder="Call when you arrive at the gate"
              className="field"
            />
          </div>

          <div>
            <label htmlFor="preparationNotes" className="label-text">
              Special preparation instructions
            </label>
            <textarea
              id="preparationNotes"
              name="preparationNotes"
              value={form.preparationNotes}
              onChange={updateField}
              rows={3}
              placeholder="Extra pepper sauce, no onions"
              className="field-area"
            />
          </div>

          {submitError && (
            <p role="alert" className="text-sm text-red-700">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-3 text-base"
          >
            {isSubmitting ? "Starting payment…" : `Pay ${formatNaira(total)}`}
          </button>
          <p className="text-[13px] text-stone-600">
            You will be redirected to Paystack to complete payment securely. Your
            order is confirmed only after the payment is verified.
          </p>
        </form>

        <aside className="flex flex-col gap-4 rounded-xl border border-stone-200 p-5 md:w-96">
          <h2 className="font-serif text-xl font-bold text-stone-900">
            Order summary
          </h2>
          <ul className="flex flex-col gap-3 text-stone-700">
            {items.map((item) => (
              <li key={item.slug} className="flex justify-between gap-4">
                <span>
                  {item.name} &times; {item.quantity}
                </span>
                <span>{formatNaira(item.amount * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-stone-200 pt-3 text-stone-700">
            <span>Subtotal</span>
            <span>{formatNaira(subtotal)}</span>
          </div>
          <div className="flex justify-between text-stone-700">
            <span>Delivery fee</span>
            <span>{formatNaira(deliveryFee)}</span>
          </div>
          <div className="flex justify-between border-t border-stone-200 pt-3 text-lg font-bold text-stone-900">
            <span>Total</span>
            <span className="text-brand-700">{formatNaira(total)}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
