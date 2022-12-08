import { Link } from "react-router-dom";
import { HiOutlineTrash } from "react-icons/hi";
import { useCart } from "../context/cartContext";
import { formatNaira } from "../lib/money";

function Cart() {
  const {
    items,
    subtotal,
    deliveryFee,
    total,
    increment,
    decrement,
    removeItem,
    clearCart,
  } = useCart();

  if (items.length === 0) {
    return (
      <section className="page-wrap flex flex-col items-start gap-5 py-12 md:py-16">
        <h1 className="font-serif text-3xl font-bold text-stone-900 md:text-4xl">
          Your Cart
        </h1>
        <p className="text-stone-600">
          Your cart is empty. Browse the menu and add your favourite meals.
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
        Your Cart
      </h1>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="flex flex-1 flex-col gap-4">
          {items.map((item) => (
            <article
              key={item.slug}
              className="flex flex-col gap-4 rounded-xl border border-stone-200 p-4 sm:flex-row sm:items-center"
            >
              <img
                src={item.image}
                alt={item.name}
                className="aspect-[16/9] w-full rounded-lg object-cover sm:h-24 sm:w-32"
              />
              <div className="flex flex-1 flex-col gap-2">
                <h2 className="font-serif text-xl font-semibold text-stone-900">
                  {item.name}
                </h2>
                <p className="text-sm leading-relaxed text-stone-600">
                  {item.description}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.name}`}
                    onClick={() => decrement(item.slug)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-300 text-lg font-semibold text-stone-700 hover:bg-stone-100"
                  >
                    &minus;
                  </button>
                  <span
                    className="min-w-8 text-center font-semibold text-stone-900"
                    aria-live="polite"
                  >
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.name}`}
                    onClick={() => increment(item.slug)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-300 text-lg font-semibold text-stone-700 hover:bg-stone-100"
                  >
                    +
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-semibold text-brand-700">
                    {formatNaira(item.amount * item.quantity)}
                  </p>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name} from cart`}
                    onClick={() => removeItem(item.slug)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-700 hover:bg-red-50"
                  >
                    <HiOutlineTrash className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}

          <Link
            to="/explore"
            className="text-sm font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
          >
            + Add more items from Food Palace
          </Link>
        </div>

        <aside className="flex w-full flex-col gap-3 rounded-xl border border-stone-200 p-5 lg:w-80">
          <h2 className="font-serif text-xl font-bold text-stone-900">
            Order summary
          </h2>
          <div className="flex justify-between text-stone-700">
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
          <Link to="/checkout" className="btn-primary mt-2 w-full">
            Proceed to Checkout
          </Link>
          <button
            type="button"
            onClick={clearCart}
            className="self-start text-sm text-stone-600 underline underline-offset-2 hover:text-brand-700"
          >
            Clear cart
          </button>
        </aside>
      </div>
    </section>
  );
}

export default Cart;
