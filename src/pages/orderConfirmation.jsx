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
      <main className="md:px-35 md:py-25 px-4 py-15 flex flex-col gap-4">
        <h2 className="md:text-4xl text-2xl font-mono font-bold">
          Verifying your payment…
        </h2>
        <p className="font-mono">Please do not close this page.</p>
      </main>
    );
  }

  if (state.status === "error") {
    return (
      <main className="md:px-35 md:py-25 px-4 py-15 flex flex-col gap-5 items-start">
        <h2 className="md:text-4xl text-2xl font-mono font-bold">
          We could not confirm this order
        </h2>
        <p className="font-mono">{state.message}</p>
        <p className="font-mono text-[14px]">
          Reference: <span className="font-bold">{reference}</span>
        </p>
        <Link
          to="/orders"
          className="bg-[rgba(255,122,24,1)] text-white px-6 py-2 rounded-md font-serif"
        >
          Back to cart
        </Link>
      </main>
    );
  }

  const { order, notification } = state;

  return (
    <main className="md:px-35 md:py-25 px-4 py-15 flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h2 className="md:text-4xl text-2xl font-mono font-bold text-[rgba(255,122,24,1)]">
          Payment successful
        </h2>
        <p className="font-mono">
          Thank you, {order.customerName}. Your order has been confirmed.
        </p>
        <p className="font-mono text-[14px]">
          Order reference: <span className="font-bold">{order.reference}</span>
        </p>
      </div>

      <section className="border border-stone-200 p-5 flex flex-col gap-3 font-mono md:max-w-xl">
        <h3 className="text-[22px] font-serif font-bold">Order summary</h3>
        <ul className="flex flex-col gap-2">
          {order.items.map((item) => (
            <li key={item.name} className="flex justify-between gap-4">
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>{formatNaira(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-stone-200 pt-3 text-[20px] font-bold">
          <span>Total paid</span>
          <span className="text-[rgba(255,122,24,1)]">
            {formatNaira(order.total)}
          </span>
        </div>
        <p className="text-[14px]">Delivering to: {order.address}</p>
        {order.deliveryInstructions && (
          <p className="text-[14px]">
            Delivery instructions: {order.deliveryInstructions}
          </p>
        )}
      </section>

      <div className="flex flex-col md:flex-row gap-4">
        <a
          href={`/api/orders/${encodeURIComponent(order.reference)}/receipt`}
          target="_blank"
          rel="noreferrer"
          className="bg-[rgba(255,122,24,1)] text-white text-center px-6 py-3 rounded-md font-serif font-semibold"
        >
          Download receipt (PDF)
        </a>
        {notification?.link && (
          <a
            href={notification.link}
            target="_blank"
            rel="noreferrer"
            className="border border-[rgba(255,122,24,1)] text-[rgba(255,122,24,1)] text-center px-6 py-3 rounded-md font-serif font-semibold"
          >
            Send order details to the restaurant on WhatsApp
          </a>
        )}
        <Link
          to="/explore"
          className="text-[rgba(30,136,229,1)] font-mono self-center"
        >
          Order something else
        </Link>
      </div>

      {notification?.link && (
        <p className="text-[12px] font-mono text-stone-500 md:max-w-xl">
          Automatic WhatsApp delivery is not connected yet, so this button opens
          WhatsApp with the full order details already written — press Send to
          notify the restaurant.
        </p>
      )}
    </main>
  );
}
