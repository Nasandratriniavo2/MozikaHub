import { useState } from "react";
import { useNavigate, useSearchParams, Link} from "react-router-dom";
import "../styles/SigninPage.css";

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caracteres.");
      return;
    }
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (!token) {
      setError("Lien invalide. Veuillez refaire une demande de reinitialisation.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/resetpassword.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirm }),
        credentials: "include",
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(data.message || "Mot de passe modifie. Redirection...");
        setTimeout(() => navigate("/SignIn"), 2000);
      } else {
        setError(data.error || "Une erreur est survenue.");
      }
    } catch (err) {
      setError("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="split-layout">
      <div className="split-branding">
        <div className="branding-content">
          <div className="brand-logo">MozikaHub</div>
          <p className="brand-tagline">
            L'ecosysteme digital dedie a la musique malagasy.
            Apprenez, partagez, progressez.
          </p>
          <div className="brand-divider"></div>
          <div className="brand-meta">
            <span>Valiha</span>
            <span className="meta-dot">·</span>
            <span>Guitare</span>
            <span className="meta-dot">·</span>
            <span>Piano</span>
          </div>
        </div>
        <div className="branding-footer">
          <span>&copy; 2026 MozikaHub</span>
        </div>
      </div>

      <div className="split-form">
        <div className="form-wrapper">
          <div className="form-header">
            <h2>Nouveau mot de passe</h2>
            <p className="form-subtitle">
              Choisissez un mot de passe securise d'au moins 8 caracteres.
            </p>
          </div>

          {error && <div className="error-message">{error}</div>}
          {success && (
            <div
              className="error-message"
              style={{
                backgroundColor: "rgba(212, 165, 116, 0.1)",
                borderColor: "var(--mzk-accent)",
                color: "var(--mzk-accent-bright)",
              }}
            >
              {success}
            </div>
          )}

          {!token ? (
            <div className="error-message">
              Lien invalide ou manquant.{" "}
              <Link to="/forgot-password" className="auth-link">
                Faire une nouvelle demande
              </Link>
            </div>
          ) : (
            <form className="signin-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="password">Nouveau mot de passe</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  placeholder="Minimum 8 caracteres"
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirm">Confirmer le mot de passe</label>
                <input
                  id="confirm"
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  minLength={8}
                  placeholder="Retapez votre mot de passe"
                />
              </div>

              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? "Enregistrement..." : "Enregistrer"}
              </button>
            </form>
          )}

          <div className="auth-footer">
            <span>Retour a la</span>
            <Link to="/SignIn" className="auth-link">
              connexion
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
