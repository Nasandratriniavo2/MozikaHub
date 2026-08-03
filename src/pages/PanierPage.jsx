import { useEffect, useState } from "react";
import AnnonceCard from "../components/AnonceCard";
import "../styles/PanierPage.css";
import { useCart } from "../context/CartContext";

function PanierPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const { refreshCartCount, setCartCount } = useCart();

  const fetchPanier = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/user/cart/getcart.php", {
        method: "GET",
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        const liste = Array.isArray(data.panier) ? data.panier : [];
        setArticles(liste);
        setCartCount(liste.length);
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

  const validerMaCommande = async () => {
    if (
      !window.confirm(
        "Confirmer l'achat de tous les instruments de votre panier ?"
      )
    ) {
      return;
    }
    try {
      const response = await fetch("/api/user/orders/validercommande.php", {
        method: "POST",
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success !== false) {
        setArticles([]);
        setCartCount(0);
        setNotice(data.message || "Commande reussie");
        setTimeout(() => setNotice(""), 3000);
      } else {
        setNotice(data.error || "Une erreur est survenue");
        setTimeout(() => setNotice(""), 3000);
      }
    } catch (err) {
      setNotice("Erreur serveur");
      setTimeout(() => setNotice(""), 3000);
    }
  };

  const totalGlobal = articles.reduce(
    (sum, item) => sum + parseFloat(item.prix || 0),
    0
  );

  return (
    <div className="panier-page-container">
      <h1>Panier</h1>

      {notice && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "12px 16px",
            marginBottom: "16px",
            borderRadius: "6px",
            border: "1px solid var(--mzk-accent)",
            background: "rgba(212, 165, 116, 0.1)",
            color: "var(--mzk-accent-bright)",
            fontSize: "0.875rem",
          }}
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            style={{
              background: "none",
              border: "none",
              color: "inherit",
              cursor: "pointer",
              fontWeight: 600,
              fontSize: "0.75rem",
            }}
          >
            Fermer
          </button>
        </div>
      )}

      {loading ? (
        <div className="loading">Chargement de votre panier...</div>
      ) : (
        <div className="panier-layout">
          <div className="panier-articles-grid">
            {articles.length === 0 ? (
              <p className="empty-cart">Votre panier est vide.</p>
            ) : (
              articles.map((item) => (
                <AnnonceCard
                  key={item.id_panier}
                  donnees={item}
                  mode="panier"
                  onActionSuccess={(idSupprime) => {
                    setArticles((prev) =>
                      prev.filter((art) => art.id_panier !== idSupprime)
                    );
                    refreshCartCount();
                  }}
                />
              ))
            )}
          </div>
          {articles.length > 0 && (
            <aside className="panier-summary">
              <h3>Resume</h3>
              <div className="summary-details">
                <p>
                  Nombre d'instruments : <strong>{articles.length}</strong>
                </p>
                <p>
                  Total :{" "}
                  <span className="total-amount">
                    {totalGlobal.toLocaleString()} Ar
                  </span>
                </p>
              </div>
              <button
                type="button"
                className="checkout-button"
                onClick={validerMaCommande}
              >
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
