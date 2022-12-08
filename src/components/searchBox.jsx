import { useState } from "react";
import { HiOutlineSearch } from "react-icons/hi";
import { useNavigate } from "react-router-dom";

function SearchBox() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    const term = query.trim();
    navigate(term ? `/explore?q=${encodeURIComponent(term)}` : "/explore");
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="relative z-10 mx-auto -mt-7 w-[calc(100%-2.5rem)] max-w-2xl"
    >
      <label htmlFor="site-search" className="sr-only">
        Search the menu
      </label>
      <HiOutlineSearch
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-stone-500"
      />
      <input
        id="site-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="What are you craving for today?"
        className="h-14 w-full rounded-full border border-stone-200 bg-white pr-28 pl-12 text-base text-stone-900 shadow-lg placeholder:text-stone-500 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/25 focus:outline-none"
      />
      <button
        type="submit"
        className="absolute top-2 right-2 bottom-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
      >
        Search
      </button>
    </form>
  );
}

export default SearchBox;
