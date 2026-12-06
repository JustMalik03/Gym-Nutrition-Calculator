import { useNavigate } from "react-router-dom";
import { FaUser, FaLock } from "react-icons/fa";
import "../css/ProfileSidebar.css";

function ProfileSidebar({ activeIndex }) {
  const navigate = useNavigate();

  return (
    <>
      <aside className="settings-sidebar">
        <div className="settings-container">
          <h3 className="sidebar-label">Settings</h3>
          <nav className="sidebar-nav">
            <button
              onClick={() => navigate("/profile/edit")}
              className={`sidebar-btn ${activeIndex === 0 ? "isActive" : ""}`}
            >
              <FaUser className="icon" />
              Account
            </button>
            <button
              onClick={() => navigate("/profile/security")}
              className={`sidebar-btn ${activeIndex === 1 ? "isActive" : ""}`}
            >
              <FaLock className="icon" />
              Security
            </button>
          </nav>
        </div>
      </aside>
    </>
  );
}

export default ProfileSidebar;
