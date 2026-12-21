import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  UserRound,
  FolderHeart
} from "lucide-react";
import { ALL_NAV_ITEMS } from "./navigation";
import {
  formatHeaderDate,
  getGreeting,
  getInitials
} from "../../utils/formatters";
import "./TopHeader.css";

function TopHeader({
  patient,
  unreadCount,
  searchRecords = [],
  onOpenMobileMenu,
  onLogout
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const searchRef = useRef(null);
  const profileRef = useRef(null);

  const greeting = getGreeting();
  const currentDate = formatHeaderDate();
  const firstName = patient?.name?.split(" ")[0] || patient?.name || "Patient";

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchFocused(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];

    const navMatches = ALL_NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(trimmed) ||
        item.keywords.some((kw) => kw.includes(trimmed))
    )
      .slice(0, 4)
      .map((item) => ({
        id: `nav-${item.path}`,
        title: item.label,
        subtitle: "Portal Page",
        path: item.path
      }));

    const recordMatches = searchRecords
      .filter(
        (rec) =>
          rec.title.toLowerCase().includes(trimmed) ||
          rec.subtitle.toLowerCase().includes(trimmed)
      )
      .slice(0, 4);

    return [...navMatches, ...recordMatches].slice(0, 6);
  }, [query, searchRecords]);

  const handleSelectResult = (path) => {
    setQuery("");
    setSearchFocused(false);
    navigate(path);
  };

  return (
    <header className="cc-header">
      <div className="cc-header-left">
        <button
          type="button"
          className="cc-mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="cc-greeting-block">
          <h2 className="cc-greeting">
            {greeting}, {firstName}
          </h2>
          <p className="cc-header-date">{currentDate}</p>
        </div>
      </div>

      <div className="cc-header-right">
        <div className="cc-search-wrap" ref={searchRef}>
          <Search size={16} className="cc-search-icon" />
          <input
            type="search"
            className="cc-search-input"
            placeholder="Search pages, appointments, doctors..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            aria-label="Search patient portal"
          />

          {searchFocused && query.trim().length > 0 && (
            <div className="cc-search-dropdown">
              {searchResults.length === 0 ? (
                <div className="cc-search-empty">
                  No matching pages or records for &ldquo;{query.trim()}&rdquo;
                </div>
              ) : (
                searchResults.map((result) => (
                  <button
                    type="button"
                    key={result.id}
                    className="cc-search-result"
                    onClick={() => handleSelectResult(result.path)}
                  >
                    <span className="cc-search-result-title">{result.title}</span>
                    <span className="cc-search-result-sub">{result.subtitle}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          className="cc-bell-btn"
          onClick={() => navigate("/notifications")}
          aria-label={`Notifications (${unreadCount} unread)`}
          title="Notifications"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="cc-bell-badge">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <div className="cc-profile-menu" ref={profileRef}>
          <button
            type="button"
            className="cc-profile-trigger"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-haspopup="menu"
          >
            <span className="cc-header-avatar">
              {getInitials(patient?.name)}
            </span>
            <span className="cc-profile-trigger-info">
              <span className="cc-profile-trigger-name">
                {patient?.name || "Patient"}
              </span>
              <span className="cc-profile-trigger-id">
                {patient?.patientId || ""}
              </span>
            </span>
            <ChevronDown size={15} className="cc-profile-chevron" />
          </button>

          {dropdownOpen && (
            <div className="cc-profile-dropdown" role="menu">
              <div className="cc-profile-dropdown-header">
                <strong>{patient?.name}</strong>
                <span>{patient?.email}</span>
              </div>

              <button
                type="button"
                role="menuitem"
                className="cc-dropdown-item"
                onClick={() => {
                  setDropdownOpen(false);
                  navigate("/profile");
                }}
              >
                <UserRound size={15} />
                <span>My Profile</span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="cc-dropdown-item"
                onClick={() => {
                  setDropdownOpen(false);
                  navigate("/health-records");
                }}
              >
                <FolderHeart size={15} />
                <span>Health Records</span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="cc-dropdown-item"
                onClick={() => {
                  setDropdownOpen(false);
                  navigate("/settings");
                }}
              >
                <Settings size={15} />
                <span>Settings</span>
              </button>

              <div className="cc-dropdown-divider" />

              <button
                type="button"
                role="menuitem"
                className="cc-dropdown-item danger"
                onClick={() => {
                  setDropdownOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default TopHeader;
