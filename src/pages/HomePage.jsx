import { Link } from "react-router-dom";
import "../styles/HomePage.css";

function HomePage() {
  return (
    <div className="homepage-container">
      {/* Barre de Navigation Épurée */}
      <nav className="homepage-nav">
        <div className="nav-logo">MozikaHub</div>
        <div className="nav-auth-buttons">
          <Link to="/signin" className="nav-btn btn-login">
            Se connecter
          </Link>
          <Link to="/signup" className="nav-btn btn-register">
            S'inscrire
          </Link>
        </div>
      </nav>

      {/* Section Héro — layout asymétrique style magazine */}
      <header className="hero-section">
        <div className="hero-content">
          <h1>
            L'écosystème digital de la{" "}
            <span className="highlight-text">Musique Malagasy</span>
          </h1>
          <p className="hero-subtitle">
            Apprenez à jouer des morceaux traditionnels, gagnez des points d'expérience (XP),
            débloquez des trophées et achetez vos instruments préférés sur notre Marketplace.
          </p>
          <div className="hero-cta-group">
            <Link to="/signup" className="cta-btn cta-primary">
              Commencer gratuitement
            </Link>
            <Link to="/signin" className="cta-btn cta-secondary">
              Accéder à mon espace
            </Link>
          </div>
        </div>
      </header>

      {/* Section Fonctionnalités — grille unifiée par bordures fines */}
      <section className="features-grid-section">
        <div className="section-header">
          <span className="section-label">Fonctionnalités</span>
          <h2>Pourquoi choisir MozikaHub ?</h2>
        </div>
        <div className="homepage-grid">
          <div className="feature-card">
            <div className="feature-number">01</div>
            <h3>Apprentissage Gamifié</h3>
            <p>
              Suivez des cours interactifs de Valiha, Guitare ou Piano. Gagnez des XP et suivez
              votre progression en temps réel.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-number">02</div>
            <h3>Marketplace Intégrée</h3>
            <p>
              Trouvez des instruments de musique authentiques vendus par la communauté ou des
              artisans certifiés de Majunga.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-number">03</div>
            <h3>Récompenses & Badges</h3>
            <p>
              Validez vos modules théoriques et pratiques pour décrocher des trophées uniques et
              enrichir votre profil.
            </p>
          </div>
        </div>
      </section>

      {/* Pied de page minimaliste */}
      <footer className="homepage-footer">
        <p>&copy; 2026 MozikaHub. Plateforme d'apprentissage et de commerce musical à Madagascar.</p>
      </footer>
    </div>
  );
}

export default HomePage;