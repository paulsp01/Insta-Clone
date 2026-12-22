
import React from "react";
import { useNavigate } from "react-router-dom";

const SearchResult = ({ user }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/profile/${user._id}`)}
      className="flex items-center gap-4 p-4 hover:bg-[#1c1c21] rounded-xl cursor-pointer transition"
    >
      <img
        src={user.profileImage || "/default-avatar.png"}
        alt={user.username}
        className="w-12 h-12 rounded-full object-cover border border-[#35353b]"
      />

      <div className="flex-1 min-w-0">
        <h3 className="text-white font-semibold text-sm">
          {user.username}
        </h3>

        <p className="text-[#a1a1aa] text-sm">
          {user.fullname}
        </p>

        {user.bio && (
          <p className="text-[#71717a] text-xs mt-1 truncate">
            {user.bio}
          </p>
        )}
      </div>
    </div>
  );
};

export default SearchResult;
