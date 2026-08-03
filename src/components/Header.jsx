import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../styles/Header.css";
import { useCart } from "../context/CartContext";

function Header() {
  const navigate = useNavigate();
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState(null);
  const { cartCount } = useCart();

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await fetch("/api/learning/getprofile.php", {
          credentials: "include",
        });
        const data = await response.json();
        if (response.ok && data.success && data.profile) {
          setUserEmail(data.profile.email);
          setUserRole(data.profile.role);
        }
      } catch (error) {
        console.error("Erreur profil :", error);
      }
    };
    fetchUserProfile();
  }, []);

  const handleLogout = async () => {
    if (!window.confirm("Voulez-vous vraiment vous deconnecter ?")) return;
    try {
      const response = await fetch("/api/auth/logout.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success) {
        navigate("/SignIn");
      } else {
        alert("Erreur lors de la deconnexion : " + (data.error || data.message));
      }
    } catch (error) {
      alert("Impossible de joindre le serveur.");
    }
  };

  const getInitials = (email) => {
    if (!email) return "U";
    return email.charAt(0).toUpperCase();
  };

  const isAdmin = userRole === 1 || userRole === "1" || userRole === "admin";

  return (
    <header className="main-header">
      <div className="header-left">
        <Link to={isAdmin ? "/admin/dashboard" : "/user"} className="logo">
          MozikaHub
        </Link>
        <nav className="nav-links">
          {isAdmin ? (
            <>
              <Link to="/admin/marketplace" className="nav-link">Boutique</Link>
              <Link to="/admin/users" className="nav-link">Utilisateurs</Link>
              <Link to="/admin/courses" className="nav-link">Cours</Link>
              <Link to="/admin/forum" className="nav-link">Forum</Link>
            </>
          ) : (
            <>
              <Link to="/user/marketplace" className="nav-link">Boutique</Link>
              <Link to="/academy" className="nav-link">Apprendre</Link>
              <Link to="/forum" className="nav-link">Forum</Link>
            </>
          )}
        </nav>
      </div>

      <div className="header-right">
        {!isAdmin && (
          <>
            <Link
              to="/user/panier"
              className="icon-button"
              title="Panier"
              style={{ position: "relative" }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              {cartCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-4px",
                    right: "-6px",
                    minWidth: "16px",
                    height: "16px",
                    padding: "0 4px",
                    borderRadius: "999px",
                    background: "var(--mzk-accent)",
                    color: "var(--mzk-void)",
                    fontSize: "0.65rem",
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    lineHeight: 1,
                  }}
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            <Link to="/messages" className="icon-button" title="Messages">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
            </Link>
          </>
        )}

        <div className="user-menu">
          <div className="avatar-circle">{getInitials(userEmail)}</div>
          <span className="user-email">{userEmail || "Mon Profil"}</span>
        </div>

        <button type="button" onClick={handleLogout} className="logout-button" title="Se deconnecter">
          Deconnexion
        </button>
      </div>
    </header>
  );
}

export default Header;
