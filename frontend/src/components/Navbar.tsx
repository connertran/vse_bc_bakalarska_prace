import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import API from "../API/api";
import logout from "../auth/logout";
import isAdmin from "../auth/isAdmin";
import getCurrentUserId from "../auth/getCurrentUserId";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [profilePic, setProfilePic] = useState<string | null>(null);

  const userId = API.token ? getCurrentUserId() : null;

  // Close the profile menu after a navigation.
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Load the logged-in user's picture for the avatar button.
  useEffect(() => {
    if (!userId) {
      setProfilePic(null);
      return;
    }

    const id = userId;
    // to cancel the useEffect (clean up function)
    // e.g. when the user logs out, while the profile picture is loading
    let isCurrent = true;

    async function loadProfilePicture() {
      try {
        const user = await API.getUser(id);
        if (isCurrent) setProfilePic(user.profile_pic);
      } catch (error) {
        console.error("Failed to load profile picture:", error);
      }
    }

    loadProfilePicture();

    return () => {
      isCurrent = false;
    };
  }, [userId]);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function handleAddCourses() {
    navigate("/admin/insert-courses");
  }

  function handlePortfolio() {
    const id = getCurrentUserId();
    if (id) return navigate(`/portfolio/${id}`);

    // not logged in user tries to click their own portfolio => log in again
    handleLogout();
  }

  function handleCreateRequests() {
    navigate("/create-requests");
  }

  function handleChat() {
    navigate("/chats");
  }

  return (
    <nav className="navbar">
      <div className="navbar-links">
        <Link to="/" className="navbar-logo">
          Logo
        </Link>

        {/* For logged in users */}
        {API.token && (
          <>
            <NavLink to="/" end>
              Find Helpers
            </NavLink>
            <NavLink to="/help-requests">Help Requests</NavLink>
            <NavLink to="/my-requests">My Requests</NavLink>
          </>
        )}
      </div>

      <div className="navbar-actions">
        {API.token ? (
          <>
            <button type="button" onClick={handleCreateRequests}>
              + Create Request
            </button>

            <button type="button" onClick={handleChat}>
              Chat
            </button>

            <div className="navbar-profile">
              <button
                type="button"
                className="navbar-avatar-button"
                onClick={() => setIsMenuOpen((open) => !open)}
                aria-label="Open profile menu"
                aria-expanded={isMenuOpen}
              >
                {profilePic ? (
                  <img
                    className="navbar-avatar"
                    src={profilePic}
                    alt=""
                    width={36}
                    height={36}
                  />
                ) : (
                  <span className="navbar-avatar navbar-avatar-fallback" />
                )}
              </button>

              {isMenuOpen && (
                <div className="navbar-menu">
                  {/* only admins can add courses */}
                  {isAdmin() && (
                    <button type="button" onClick={handleAddCourses}>
                      Add courses
                    </button>
                  )}
                  <button type="button" onClick={handlePortfolio}>
                    Portfolio
                  </button>
                  <button type="button" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
