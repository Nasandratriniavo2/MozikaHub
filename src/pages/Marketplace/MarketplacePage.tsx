import AnnonceCard from "../../components/AnonceCard";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../styles/MarketPlacePage.css";

function MarketplacePage() {
    const [annonces, setAnnonces] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCat, setSelectedCat] = useState(null); // null signifie "Tous"

    // Fonction centrale pour charger les annonces
    const fetchAnnonces = async (idCat = null) => {
        setLoading(true);
        setSelectedCat(idCat); // Pour savoir quel bouton mettre en bleu (active)
        
        try {
            // Si idCat est nul, on appelle la route générale, sinon la route filtre
            const url = idCat 
                ? `/api/user/marketplace_filtre.php?id_categorie=${idCat}` 
                : '/api/user/marketplace.php';
                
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

    // Chargement initial des catégories et de TOUTES les annonces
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
        fetchAnnonces(null); // Charge "Tous" par défaut au démarrage
    }, []);

    return (
        <div className="marketplace-container">
            <header className="marketplace-header">
                <div>
                    <h1>Marketplace Mozika</h1>
                    <p className="subtitle">Trouvez ou vendez vos instruments</p>
                </div>
                <Link to="/user/AddAnnonce" className="add-button">
                    <span className="icon">+</span> Publier une annonce
                </Link>
            </header>
            
            <hr className="separator" />

            <div className="marketplace-content">
                <aside className="sidebar-categories">
                    <h3>Catégories</h3>
                    <ul>
                        <li>
                            <button 
                                className={`category-item ${selectedCat === null ? 'active' : ''}`}
                                onClick={() => fetchAnnonces(null)}
                            >
                                Tous les instruments
                            </button>
                        </li>
                        {categories.map((cat) => (
                            <li key={cat.id_categorie}>
                                <button 
                                    className={`category-item ${selectedCat === cat.id_categorie ? 'active' : ''}`}
                                    onClick={() => fetchAnnonces(cat.id_categorie)}
                                >
                                    {cat.nom_categorie}
                                </button>
                            </li>
                        ))}
                    </ul>
                </aside>

                <main className="annonces-main">
                    {loading ? (
                        <div className="loading">Mise à jour de la boutique...</div>
                    ) : (
                        <div className="annonces-grid">
                            {annonces.length === 0 ? (
                                <p className="no-annonce">Aucun instrument trouvé dans cette section.</p>
                            ) : (
                                annonces.map((item) => (
                                    <AnnonceCard key={item.id_annonce} donnees={item} />
                                ))
                            )}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default MarketplacePage;