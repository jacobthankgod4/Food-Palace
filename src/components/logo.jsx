import { Link } from "react-router-dom";

function Logo({ className = "text-brand-700" }) {
  return (
    <Link
      to="/"
      aria-label="Food Palace home"
      className={`font-serif text-2xl font-bold tracking-tight whitespace-nowrap ${className}`}
    >
      Food Palace
    </Link>
  );
}

export default Logo;
