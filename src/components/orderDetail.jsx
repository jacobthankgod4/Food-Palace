import { Link } from "react-router-dom";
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
      <main className="md:px-35 md:py-25 px-4 py-15 flex flex-col gap-7 items-start">
        <h2 className="md:text-5xl font-mono font-bold">Your Cart</h2>
        <p className="font-mono text-[16px]">
          Your cart is empty. Browse the menu and add your favourite meals.
        </p>
        <Link
          to="/explore"
          className="bg-[rgba(255,122,24,1)] text-white md:font-bold px-6 py-2 rounded-md font-serif"
        >
          Browse the menu
        </Link>
      </main>
    );
  }

  return (
    <main className="md:px-35 md:py-25 px-4 py-15 flex flex-col gap-7 items-start">
      <h2 className="md:text-5xl font-mono font-bold">Your Cart</h2>
      <div className="flex flex-col md:gap-10 gap-5">
        {items.map((item) => (
          <div
            key={item.slug}
            className="flex items-center md:gap-10 gap-1  border border-stone-200"
          >
            <img
              src={item.image}
              alt={item.name}
              className="w-25 md:w-30
            "
            />
            <div className="flex flex-col md:flex-row items-center md:gap-40">
              <div className="flex flex-col md:gap-2">
                <h2 className="md:text-[25px] font-medium  font-serif">
                  {item.name}
                </h2>
                <p className="md:text-[16px] text-[13px] font-mono">
                  {item.description}
                </p>
              </div>
              <div className="flex md:gap-60 md:flex-row flex-col gap-5 py-2 px-3">
                <div className="flex items-center justify-between md:justify-center md:gap-15 ">
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.name}`}
                    onClick={() => increment(item.slug)}
                    className="bg-[rgba(189,189,189,1)] cursor-pointer md:text-[18px] px-1.5 rounded-md md:font-bold"
                  >
                    +
                  </button>
                  <h3 className="md:text-4xl md:font-bold">{item.quantity}</h3>
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.name}`}
                    onClick={() => decrement(item.slug)}
                    className="bg-[rgba(189,189,189,1)] cursor-pointer md:text-[18px] px-1.5 rounded-md md:font-bold"
                  >
                    -
                  </button>
                </div>
                <div className="flex md:gap-15 md:px-10 items-center gap-45">
                  <p className="text-[rgba(255,122,24,1)] md:text-2xl md:font-bold">
                    {formatNaira(item.amount * item.quantity)}
                  </p>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name} from cart`}
                    onClick={() => removeItem(item.slug)}
                    className="md:bg-[rgba(255,122,24,1)] bg-black text-white md:font-bold px-1.5 rounded-md cursor-pointer"
                  >
                    X
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        <Link to="/explore" className="text-[rgba(30,136,229,1)]">
          {" "}
          + Add more items from Food Palace
        </Link>
      </div>

      <section className="w-full md:max-w-md border border-stone-200 p-5 flex flex-col gap-3 font-mono">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatNaira(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Delivery fee</span>
          <span>{formatNaira(deliveryFee)}</span>
        </div>
        <div className="flex justify-between text-[20px] font-bold border-t border-stone-200 pt-3">
          <span>Total</span>
          <span className="text-[rgba(255,122,24,1)]">
            {formatNaira(total)}
          </span>
        </div>
        <Link
          to="/checkout"
          className="bg-[rgba(255,122,24,1)] text-white text-center rounded-md py-3 font-serif font-semibold"
        >
          Proceed to Checkout
        </Link>
        <button
          type="button"
          onClick={clearCart}
          className="text-[rgba(30,136,229,1)] text-[14px] self-start cursor-pointer"
        >
          Clear cart
        </button>
      </section>
    </main>
  );
}

export default Cart;
