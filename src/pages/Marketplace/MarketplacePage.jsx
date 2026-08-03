import AnnonceCard from "../../components/AnonceCard";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../styles/MarketPlacePage.css";

function MarketplacePage() {
  const [annonces, setAnnonces] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCat, setSelectedCat] = useState(null);

  const fetchAnnonces = async (idCat = null) => {
    setLoading(true);
    setSelectedCat(idCat);
    try {
      const url = idCat 
        ? `/api/user/marketplace/marketplace_filtre.php?id_categorie=${idCat}` 
        : '/api/user/marketplace/marketplace.php';
      const response = await fetch(url, { 
        method: 'POST', 
        credentials: 'include' 
      });
      if (response.ok) {
        const data = await response.json();
        setAnnonces(data.annonce || []);
      }
    } catch (err) {
      console.error("Erreur lors du chargement des annonces :", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch('/api/categories.php');
        if (res.ok) {
          const data = await res.json();
          setCategories(data.categories || []);
        }
      } catch (e) {
        console.error("Erreur catégories :", e);
      }
    };
    fetchCategories();
    fetchAnnonces(null);
  }, []);

  return (
    <div className="marketplace-container">
      {/* En-tête aligné, bouton publier à droite */}
      <header className="marketplace-header">
        <div className="header-content">
          <h1>Marketplace</h1>
          <p className="subtitle">Instruments de musique à Madagascar</p>
        </div>
        <Link to="/user/AddAnnonce" className="publish-btn">
          <span className="btn-icon">+</span>
          <span>Publier une annonce</span>
        </Link>
      </header>

      {/* Filtres par catégorie — sans bordures */}
      <div className="categories-filter">
        <button 
          className={`category-badge ${selectedCat === null ? 'active' : ''}`}
          onClick={() => fetchAnnonces(null)}
        >
          Tous
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id_categorie}
            className={`category-badge ${selectedCat === cat.id_categorie ? 'active' : ''}`}
            onClick={() => fetchAnnonces(cat.id_categorie)}
          >
            {cat.nom_categorie}
          </button>
        ))}
      </div>

      {/* Grille d'annonces */}
      <main className="annonces-main">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <span>Chargement...</span>
          </div>
        ) : (
          <div className="annonces-grid">
            {annonces.length === 0 ? (
              <div className="empty-state">
                <p>Aucun instrument trouvé</p>
              </div>
            ) : (
              annonces.map((item) => (
                <AnnonceCard 
                  key={item.id_annonce} 
                  donnees={item} 
                  mode="marketplace"
                />
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default MarketplacePage;