import { useEffect, useRef, useState } from "react";
import { useCart } from "../context/cartContext";

function AddToCartButton({
  product,
  quantity = 1,
  className = "btn-primary",
  label = "Add to cart",
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function handleAdd() {
    const name = product.name ?? product.title;
    addItem({ ...product, name }, quantity);
    setAdded(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1600);
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      className={className}
      aria-label={label === "Add to cart" ? `Add ${product.name ?? product.title} to cart` : undefined}
    >
      <span aria-live="polite">{added ? "Added to cart ✓" : label}</span>
    </button>
  );
}

export default AddToCartButton;
