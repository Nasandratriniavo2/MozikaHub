import { useEffect, useState } from "react";
import AnnonceCard from "../components/AnonceCard"; 
import '../styles/PanierPage.css';

function PanierPage() {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);

    // 1. Fonction pour charger le panier
    const fetchPanier = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/user/panier/getcart.php', { 
                method: 'GET', 
                credentials: 'include' 
            });

            if (response.ok) {
                const data = await response.json();
                setArticles(data || []);
            }
        } catch (err) {
            console.error("Erreur lors du chargement du panier :", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPanier();
    }, []);

    // 2. Fonction pour envoyer la commande finale
    const validerMaCommande = async () => {
        if (!window.confirm("Confirmer l'achat de tous les instruments de votre panier ?")) return;

        try {
            const response = await fetch('/api/user/commande/validercommande.php', {
                method: 'POST',
                credentials: 'include'
            });
            const data = await response.json();

            if (response.ok) {
                alert(data.message || "Commande réussie !");
                setArticles([]); // On vide l'écran puisque la BDD est vidée
            } else {
                alert(data.error || "Une erreur est survenue.");
            }
        } catch (err) {
            alert("Erreur serveur.");
        }
    };

    // 3. Calcul du prix total global du panier
    const totalGlobal = articles.reduce((sum, item) => sum + parseFloat(item.prix), 0);

    return (
        <div className="panier-page-container">
            <h1>Mon Panier MozikaHub</h1>
            <hr className="separator" />

            {loading ? (
                <div className="loading">Chargement de votre panier...</div>
            ) : (
                <div className="panier-layout">
                    {/* Zone Gauche : La liste des cartes */}
                    <div className="panier-articles-grid">
                        {articles.length === 0 ? (
                            <p className="empty-cart">Votre panier est vide.</p>
                        ) : (
                            articles.map((item) => (
                                <AnnonceCard 
                                    key={item.id_panier} 
                                    donnees={item} 
                                    mode="panier" // Ici on change le comportement de la carte !
                                    onActionSuccess={(idSupprime) => {
                                        setArticles(articles.filter(art => art.id_panier !== idSupprime));
                                    }}
                                />
                            ))
                        )}
                    </div>

                    {/* Zone Droite : Le récapitulatif financier */}
                    {articles.length > 0 && (
                        <aside className="panier-summary">
                            <h3>Résumé</h3>
                            <div className="summary-details">
                                <p>Nombre d'instruments : <strong>{articles.length}</strong></p>
                                <p>Total : <span className="total-amount">{totalGlobal.toLocaleString()} Ar</span></p>
                            </div>
                            <button className="checkout-button" onClick={validerMaCommande}>
                                Confirmer l'achat
                            </button>
                        </aside>
                    )}
                </div>
            )}
        </div>
    );
}

export default PanierPage;