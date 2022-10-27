import { Link } from "react-router-dom";

function Logo() {
  return (
    <Link to="/" aria-label="Food Palace">
      <span className="font-serif text-2xl font-bold whitespace-nowrap text-[rgba(255,122,24,1)]">
        Food Palace
      </span>
    </Link>
  );
}

export default Logo;
