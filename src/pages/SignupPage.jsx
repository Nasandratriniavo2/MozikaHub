import { useState } from "react";
import { useNavigate, Link} from "react-router-dom";
import "../styles/SignupPage.css";

function SignupPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); // Réinitialiser les erreurs précédentes

    // 1. Validation côté Front-end
    if (password !== confirm) {
      setError("Les mots de passe ne correspondent pas.");
      return; // Bloque l'envoi vers le serveur
    }

    try {
      const reponse = await fetch("/api/auth/signup.php", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, confirm }),
        credentials: 'include'
      });

      const data = await reponse.json();

      if (data.success) {
        navigate("/SignIn");
      } else {
        // 2. Gestion des erreurs renvoyées par le PHP (email existant, format invalide, etc.)
        setError(data.error || "Une erreur est survenue lors de l'inscription.");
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
            L'écosystème digital dédié à la musique malagasy.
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
            <h2>Créer un compte</h2>
            <p className="form-subtitle">
              Rejoignez la communauté MozikaHub en quelques secondes.
            </p>
          </div>

          {/* Affichage du message d'erreur s'il existe */}
          {error && <div className="error-message" style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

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
                placeholder="Minimum 8 caractères"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirm">Confirmer le mot de passe</label>
              <input
                id="confirm"
                type="password"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                required
                placeholder="Retapez votre mot de passe"
              />
            </div>

            <button type="submit" className="submit-btn">
              S'inscrire
            </button>
          </form>

          <div className="auth-footer">
            <span>Déjà un compte ?</span>
            <Link to="/signin" className="auth-link">
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;