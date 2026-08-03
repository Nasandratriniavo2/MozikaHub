import { useState } from "react";
import { Link} from "react-router-dom";
import "../styles/SigninPage.css";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [devInfo, setDevInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setDevInfo("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgotpassword.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
        credentials: "include",
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(data.message || "Si un compte existe, un email a ete envoye.");
        // Mode developpement : afficher le lien de test
        if (data.dev_url) {
          setDevInfo(data.dev_url);
        }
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
            <h2>Mot de passe oublie</h2>
            <p className="form-subtitle">
              Entrez votre email. Si un compte y est associe, vous recevrez un lien de reinitialisation.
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
          {devInfo && (
            <div
              className="error-message"
              style={{
                backgroundColor: "rgba(212, 165, 116, 0.08)",
                borderColor: "var(--mzk-hairline-strong)",
                color: "var(--mzk-grey)",
                fontSize: "0.8rem",
                wordBreak: "break-all",
              }}
            >
              <strong>Mode dev — lien de test :</strong>
              <br />
              <Link to={devInfo.replace("http://localhost:5173", "")} className="auth-link">
                {devInfo}
              </Link>
            </div>
          )}

          <form className="signin-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="vous@exemple.com"
              />
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "Envoi..." : "Envoyer le lien"}
            </button>
          </form>

          <div className="auth-footer">
            <span>Vous vous souvenez ?</span>
            <Link to="/SignIn" className="auth-link">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
