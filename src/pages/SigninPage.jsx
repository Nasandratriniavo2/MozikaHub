import { useState } from "react"
import { useNavigate, Link} from "react-router-dom";
import "../styles/SigninPage.css"

function SigninPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const reponse = await fetch("/api/auth/signin.php", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include'
      });
      const data = await reponse.json();

      if (reponse.ok) {
        if (data.role === 2) 
          navigate("/user");
        else if (data.role === 1)
          navigate("/admin");
      } else {
        setError(data.error || "Une erreur est survenue lors de la connexion.");
      }
    } catch (err) {
      setError("Impossible de contacter le serveur.");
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
            <h2>Connexion</h2>
            <p className="form-subtitle">
              Accedez a votre espace personnel pour continuer votre apprentissage.
            </p>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <form className="signin-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="vous@exemple.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="Votre mot de passe"
              />
            </div>

            <div style={{ textAlign: "right", marginBottom: "8px" }}>
              <Link
                to="/forgot-password"
                className="auth-link"
                style={{ fontSize: "0.8125rem" }}
              >
                Mot de passe oublie ?
              </Link>
            </div>

            <button type="submit" className="submit-btn">
              Se connecter
            </button>
          </form>

          <div className="auth-footer">
            <span>Pas encore de compte ?</span>
            <Link to="/signup" className="auth-link">
              S'inscrire
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SigninPage;
