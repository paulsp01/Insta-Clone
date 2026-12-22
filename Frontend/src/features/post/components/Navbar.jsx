
import { NavLink, useNavigate } from "react-router-dom";
import {
  House,
  Search,
  Heart,
  PlusSquare,
  Menu,
  UserRound,
  Bookmark,
  X,
  LogOut,
  LockKeyhole,
} from "lucide-react";

import { NotificationContext } from "../../notification/context/notification.context.jsx";
import { useContext, useState } from "react";
import { AuthContext } from "../../auth/context/auth.context.jsx";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { unreadCount } = useContext(NotificationContext);

  const profileImage = user?.profileImage;

  const [showMore, setShowMore] = useState(false);

  const navigate = useNavigate();

  const navItems = [
    { name: "Home", path: "/feed", icon: House },
    { name: "Search", path: "/search", icon: Search },
    { name: "Notifications", path: "/notifications", icon: Heart },
    { name: "Create", path: "/create-post", icon: PlusSquare },
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-4 px-3 py-3 rounded-lg transition-all
    hover:bg-[#1c1c21] ${
      isActive
        ? "font-bold text-white bg-[#1c1c21]"
        : "text-[#a1a1aa] hover:text-white"
    }`;

  const handleLogout = async () => {
    try {
      setShowMore(false);

      await logout();

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleSaved = () => {
    setShowMore(false);
    navigate("/saved");
  };

  const handleUpdatePassword = () => {
    setShowMore(false);
    navigate("/update-password");
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex fixed top-0 left-0 h-screen w-[245px] bg-[#09090b] border-r border-[#27272a] flex-col px-4 py-8 z-50">

        {/* Logo */}
        <NavLink
          to="/feed"
          className="text-3xl font-bold font-serif px-3 mb-10 text-white"
        >
          Instagram
        </NavLink>

        {/* Navigation */}
        <nav className="flex flex-col gap-2 flex-1">

          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={linkClass}
              >
                <div className="relative">

                  <Icon size={25} strokeWidth={1.8} />

                  {item.name === "Notifications" && unreadCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}

                </div>

                <span className="text-base">
                  {item.name}
                </span>

              </NavLink>
            );
          })}

          {/* Profile */}
          <NavLink to="/profile" className={linkClass}>

            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-7 h-7 rounded-full object-cover"
              />
            ) : (
              <UserRound size={25} strokeWidth={1.8} />
            )}

            <span>Profile</span>

          </NavLink>

        </nav>

        {/* More Button */}
        <button
          onClick={() => setShowMore((prev) => !prev)}
          className="flex items-center gap-4 px-3 py-3 rounded-lg hover:bg-[#1c1c21] text-[#a1a1aa] hover:text-white transition-all"
        >
          {showMore ? <X size={25} /> : <Menu size={25} />}
          <span>More</span>
        </button>

      </aside>

      {/* More Panel */}
      {showMore && (
        <>
          <div
            onClick={() => setShowMore(false)}
            className="hidden md:block fixed inset-0 bg-black/40 z-[55]"
          />

          <div className="hidden md:flex fixed bottom-20 left-4 w-[260px] bg-[#141417] rounded-xl shadow-2xl border border-[#27272a] p-3 z-[60] flex-col">

            {/* Saved */}
            <button
              onClick={handleSaved}
              className="flex items-center gap-4 px-4 py-4 rounded-lg hover:bg-[#1c1c21] text-[#e4e4e7] transition"
            >
              <Bookmark size={24} strokeWidth={1.8} />
              <span className="font-medium">Saved</span>
            </button>

            {/* Update Password */}
            <button
              onClick={handleUpdatePassword}
              className="flex items-center gap-4 px-4 py-4 rounded-lg hover:bg-[#1c1c21] text-[#e4e4e7] transition"
            >
              <LockKeyhole size={24} strokeWidth={1.8} />
              <span className="font-medium">Update-Password</span>
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-4 px-4 py-4 rounded-lg hover:bg-red-500/10 text-red-400 transition"
            >
              <LogOut size={24} strokeWidth={1.8} />
              <span className="font-medium">Log out</span>
            </button>

          </div>
        </>
      )}

      {/* Mobile Bottom Navbar */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-[#09090b] border-t border-[#27272a] flex items-center justify-around py-3 z-50">

        <NavLink to="/feed">
          {({ isActive }) => (
            <House
              size={25}
              fill={isActive ? "white" : "none"}
              color={isActive ? "white" : "#a1a1aa"}
            />
          )}
        </NavLink>

        <NavLink to="/search">
          {({ isActive }) => (
            <Search
              size={25}
              color={isActive ? "white" : "#a1a1aa"}
            />
          )}
        </NavLink>

        <NavLink to="/create-post">
          {({ isActive }) => (
            <PlusSquare
              size={25}
              color={isActive ? "white" : "#a1a1aa"}
            />
          )}
        </NavLink>

        <NavLink to="/notifications" className="relative">
          {({ isActive }) => (
            <>
              <Heart
                size={25}
                fill={isActive ? "white" : "none"}
                color={isActive ? "white" : "#a1a1aa"}
              />

              {unreadCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </>
          )}
        </NavLink>

        <NavLink to="/profile">
          {({ isActive }) => (
            profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className={`w-7 h-7 rounded-full object-cover ${
                  isActive
                    ? "ring-2 ring-white ring-offset-2 ring-offset-[#09090b]"
                    : ""
                }`}
              />
            ) : (
              <UserRound
                size={25}
                strokeWidth={1.8}
                color={isActive ? "white" : "#a1a1aa"}
              />
            )
          )}
        </NavLink>

      </nav>

    </>
  );
};

export default Navbar;
