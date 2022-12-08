import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { formatNaira } from "../lib/money";
import { useCart } from "../context/cartContext";

export default function OrderConfirmation() {
  const [params] = useSearchParams();
  const reference = params.get("reference") || "";
  const [state, setState] = useState({ status: "verifying" });
  const { clearCart } = useCart();

  useEffect(() => {
    if (!reference) {
      setState({ status: "error", message: "No order reference was provided." });
      return;
    }

    let cancelled = false;

    async function verify() {
      try {
        const response = await fetch(
          `/api/payments/verify?reference=${encodeURIComponent(reference)}`,
        );
        const payload = await response.json().catch(() => ({}));
        if (cancelled) return;

        if (!response.ok) {
          setState({
            status: "error",
            message: payload.message || "We could not verify this payment.",
          });
          return;
        }
        setState({ status: "success", ...payload });
        clearCart();
      } catch {
        if (!cancelled) {
          setState({
            status: "error",
            message: "We could not reach the payment server. Please try again.",
          });
        }
      }
    }

    verify();
    return () => {
      cancelled = true;
    };
  }, [reference, clearCart]);

  if (state.status === "verifying") {
    return (
      <section className="page-wrap flex flex-col gap-4 py-12 md:py-16">
        <h1 className="font-serif text-2xl font-bold text-stone-900 md:text-3xl">
          Verifying your payment…
        </h1>
        <p className="text-stone-600">Please do not close this page.</p>
      </section>
    );
  }

  if (state.status === "error") {
    return (
      <section className="page-wrap flex flex-col items-start gap-4 py-12 md:py-16">
        <h1 className="font-serif text-2xl font-bold text-stone-900 md:text-3xl">
          We could not confirm this order
        </h1>
        <p className="text-stone-600">{state.message}</p>
        <p className="text-sm text-stone-600">
          Reference: <span className="font-semibold text-stone-900">{reference}</span>
        </p>
        <Link to="/orders" className="btn-primary">
          Back to cart
        </Link>
      </section>
    );
  }

  const { order, notification } = state;

  return (
    <section className="page-wrap flex flex-col gap-8 py-10 md:py-14">
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-2xl font-bold text-brand-700 md:text-4xl">
          Payment successful
        </h1>
        <p className="text-stone-700">
          Thank you, {order.customerName}. Your order has been confirmed.
        </p>
        <p className="text-sm text-stone-600">
          Order reference:{" "}
          <span className="font-semibold text-stone-900">{order.reference}</span>
        </p>
      </div>

      <section className="flex max-w-xl flex-col gap-3 rounded-xl border border-stone-200 p-5">
        <h2 className="font-serif text-xl font-bold text-stone-900">
          Order summary
        </h2>
        <ul className="flex flex-col gap-2 text-stone-700">
          {order.items.map((item) => (
            <li key={item.name} className="flex justify-between gap-4">
              <span>
                {item.name} &times; {item.quantity}
              </span>
              <span>{formatNaira(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-stone-200 pt-3 text-lg font-bold text-stone-900">
          <span>Total paid</span>
          <span className="text-brand-700">{formatNaira(order.total)}</span>
        </div>
        <p className="text-sm text-stone-600">Delivering to: {order.address}</p>
        {order.deliveryInstructions && (
          <p className="text-sm text-stone-600">
            Delivery instructions: {order.deliveryInstructions}
          </p>
        )}
      </section>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
        <a
          href={`/api/orders/${encodeURIComponent(order.reference)}/receipt`}
          target="_blank"
          rel="noreferrer"
          className="btn-primary"
        >
          Download receipt (PDF)
        </a>
        {notification?.link && (
          <a
            href={notification.link}
            target="_blank"
            rel="noreferrer"
            className="btn-outline"
          >
            Send order details to the restaurant on WhatsApp
          </a>
        )}
        <Link
          to="/explore"
          className="self-center text-sm font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
        >
          Order something else
        </Link>
      </div>

      {notification?.link && (
        <p className="max-w-xl text-[13px] text-stone-600">
          Automatic WhatsApp delivery is not connected yet, so this button opens
          WhatsApp with the full order details already written — press Send to
          notify the restaurant.
        </p>
      )}
    </section>
  );
}
