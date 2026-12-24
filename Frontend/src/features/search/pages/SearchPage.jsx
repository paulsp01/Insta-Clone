
import React, { useEffect, useState } from "react";
import { Search, X } from "lucide-react";

import api from "../../api.js";
import SearchResult from "../components/SearchResult.jsx";
import Navbar from "../../post/components/Navbar.jsx";

const SearchPage = () => {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const searchQuery = query.trim();

    if (!searchQuery) {
      setUsers([]);
      setError("");
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const res = await api.get(
          `/user/search?query=${encodeURIComponent(searchQuery)}`
        );

        setUsers(res.data.data.users || []);
      } catch (err) {
        setUsers([]);

        setError(
           error.response?.data?.errors?.[0]|| err.response?.data?.message ||
          "Unable to search users"
        );
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  const handleClear = () => {
    setQuery("");
    setUsers([]);
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <Navbar />

      <div className="md:ml-[245px] px-4 py-8">
        <div className="max-w-2xl mx-auto">

          {/* Heading */}
          <h1 className="text-2xl font-bold mb-6 text-white">
            Search
          </h1>

          {/* Search Input */}
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a1a1aa]"
            />

            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by username or name..."
              className="w-full bg-[#1c1c21] border border-[#35353b] rounded-xl py-4 pl-12 pr-12 text-white placeholder:text-[#71717a] outline-none focus:border-[#6366f1] focus:ring-1 focus:ring-[#6366f1] transition"
            />

            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#a1a1aa] hover:text-white transition"
              >
                <X size={20} />
              </button>
            )}
          </div>

          {/* Search Results */}
          <div className="mt-6">

            {loading && (
              <p className="text-center text-[#a1a1aa] py-8">
                Searching users...
              </p>
            )}

            {!loading && error && (
              <p className="text-center text-red-400 py-8">
                {error}
              </p>
            )}

            {!loading && !error && query.trim() && users.length === 0 && (
              <p className="text-center text-[#a1a1aa] py-8">
                No users found.
              </p>
            )}

            {!loading && users.length > 0 && (
              <div className="space-y-2">
                {users.map((user) => (
                  <SearchResult
                    key={user._id}
                    user={user}
                  />
                ))}
              </div>
            )}

            {!query.trim() && (
              <div className="text-center py-16">
                <Search
                  size={40}
                  className="mx-auto text-[#71717a] mb-4"
                />

                <h2 className="text-lg font-semibold text-[#e4e4e7]">
                  Search for users
                </h2>

                <p className="text-sm text-[#71717a] mt-2">
                  Find people by their username or full name.
                </p>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
