import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/cartContext";
import { formatNaira } from "../lib/money";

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
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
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
        // The cart is cleared only after a verified payment, so a failed or
        // abandoned payment does not lose the customer's basket.
        window.location.href = payload.authorizationUrl;
        return;
      }

      navigate(`/order-confirmation?reference=${payload.reference}`);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <main className="md:px-35 md:py-25 px-4 py-15 flex flex-col gap-7 items-start">
        <h2 className="md:text-5xl font-mono font-bold">Checkout</h2>
        <p className="font-mono">Your cart is empty, so there is nothing to pay for yet.</p>
        <Link
          to="/explore"
          className="bg-[rgba(255,122,24,1)] text-white md:font-bold px-6 py-2 rounded-md font-serif"
        >
          Browse the menu
        </Link>
      </main>
    );
  }

  const fieldClass =
    "border border-stone-400 rounded-md h-12 px-4 w-full placeholder:font-semibold placeholder:text-[17px] outline-stone-400";

  return (
    <main className="md:px-35 md:py-25 px-4 py-15 flex flex-col gap-10">
      <h2 className="md:text-5xl font-mono font-bold">Checkout</h2>
      <div className="flex flex-col md:flex-row md:items-start md:gap-20 gap-12">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 md:w-[55%]">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="fullName"
              className="text-[18px] text-[rgba(59,71,88,1)]"
            >
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              value={form.fullName}
              onChange={updateField}
              placeholder="Chuks Okonkwo"
              className={fieldClass}
              aria-invalid={Boolean(errors.fullName)}
            />
            {errors.fullName && (
              <p className="text-[13px] text-red-600 font-mono">{errors.fullName}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="phone"
              className="text-[18px] text-[rgba(59,71,88,1)]"
            >
              Phone number
            </label>
            <input
              id="phone"
              name="phone"
              inputMode="tel"
              value={form.phone}
              onChange={updateField}
              placeholder="09011838106"
              className={fieldClass}
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && (
              <p className="text-[13px] text-red-600 font-mono">{errors.phone}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="email"
              className="text-[18px] text-[rgba(59,71,88,1)]"
            >
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              placeholder="name@gmail.com"
              className={fieldClass}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && (
              <p className="text-[13px] text-red-600 font-mono">{errors.email}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="address"
              className="text-[18px] text-[rgba(59,71,88,1)]"
            >
              Delivery address
            </label>
            <textarea
              id="address"
              name="address"
              value={form.address}
              onChange={updateField}
              rows={3}
              placeholder="12 Taste Boulevard, Lekki Phase 1, Lagos"
              className="border border-stone-400 rounded-md px-4 py-3 w-full placeholder:font-semibold placeholder:text-[17px] outline-stone-400"
              aria-invalid={Boolean(errors.address)}
            />
            {errors.address && (
              <p className="text-[13px] text-red-600 font-mono">{errors.address}</p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="deliveryInstructions"
              className="text-[18px] text-[rgba(59,71,88,1)]"
            >
              Delivery instructions
            </label>
            <input
              id="deliveryInstructions"
              name="deliveryInstructions"
              value={form.deliveryInstructions}
              onChange={updateField}
              placeholder="Call when you arrive at the gate"
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="preparationNotes"
              className="text-[18px] text-[rgba(59,71,88,1)]"
            >
              Special preparation instructions
            </label>
            <textarea
              id="preparationNotes"
              name="preparationNotes"
              value={form.preparationNotes}
              onChange={updateField}
              rows={3}
              placeholder="Extra pepper sauce, no onions"
              className="border border-stone-400 rounded-md px-4 py-3 w-full placeholder:font-semibold placeholder:text-[17px] outline-stone-400"
            />
          </div>

          {submitError && (
            <p className="text-[14px] text-red-600 font-mono">{submitError}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-[rgba(255,122,24,1)] w-full rounded-md text-white py-3 cursor-pointer text-[18px] font-semibold font-serif disabled:opacity-60"
          >
            {isSubmitting ? "Starting payment…" : `Pay ${formatNaira(total)}`}
          </button>
          <p className="text-[12px] font-mono text-stone-500">
            You will be redirected to Paystack to complete payment securely. Your
            order is confirmed only after the payment is verified.
          </p>
        </form>

        <section className="md:w-[45%] border border-stone-200 p-5 flex flex-col gap-4 font-mono">
          <h3 className="text-[22px] font-serif font-bold">Order summary</h3>
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li key={item.slug} className="flex justify-between gap-4">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{formatNaira(item.amount * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-stone-200 pt-3">
            <span>Subtotal</span>
            <span>{formatNaira(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Delivery fee</span>
            <span>{formatNaira(deliveryFee)}</span>
          </div>
          <div className="flex justify-between text-[20px] font-bold">
            <span>Total</span>
            <span className="text-[rgba(255,122,24,1)]">
              {formatNaira(total)}
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
