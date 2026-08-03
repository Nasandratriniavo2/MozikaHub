import { useState } from "react";
import "../styles/AnnonceCard.css";
import { useCart } from "../context/CartContext";

function AnnonceCard({ donnees, mode = "marketplace", onActionSuccess }) {
  const [imageError, setImageError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const { refreshCartCount } = useCart();

  const imageSource =
    !imageError && donnees.image
      ? `/uploads/${donnees.image}`
      : "/placeholder-instrument.jpg";

  const gererClicBouton = async () => {
    if (busy) return;

    if (mode === "marketplace") {
      setBusy(true);
      setFeedback("");
      try {
        const reponse = await fetch("/api/user/cart/addtocart.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id_annonce: donnees.id_annonce }),
          credentials: "include",
        });
        const data = await reponse.json();
        if (reponse.ok && data.success !== false) {
          setFeedback(data.message || "Ajoute au panier");
          await refreshCartCount();
          if (onActionSuccess) onActionSuccess(donnees.id_annonce);
        } else {
          setFeedback(data.error || "Impossible d'ajouter au panier");
        }
      } catch (err) {
        setFeedback("Impossible de joindre le serveur");
      } finally {
        setBusy(false);
        setTimeout(() => setFeedback(""), 2500);
      }
    } else if (mode === "panier") {
      if (!window.confirm("Retirer cet instrument du panier ?")) return;
      setBusy(true);
      try {
        const reponse = await fetch("/api/user/cart/removefromcart.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id_panier: donnees.id_panier }),
          credentials: "include",
        });
        const data = await reponse.json();
        if (reponse.ok && data.success !== false) {
          await refreshCartCount();
          if (onActionSuccess) onActionSuccess(donnees.id_panier);
        } else {
          setFeedback(data.error || "Impossible de retirer l'article");
          setTimeout(() => setFeedback(""), 2500);
        }
      } catch (err) {
        setFeedback("Erreur de connexion au serveur");
        setTimeout(() => setFeedback(""), 2500);
      } finally {
        setBusy(false);
      }
    }
  };

  return (
    <div className="annonce-card">
      <div className="card-image-wrapper">
        <img
          src={imageSource}
          alt={donnees.titre}
          onError={() => setImageError(true)}
        />
        <span className="card-category">
          {donnees.nom_categorie || "Instrument"}
        </span>
      </div>

      <div className="card-content">
        <h3 className="card-title">{donnees.titre}</h3>
        <p className="card-description">
          {donnees.description?.substring(0, 70)}
          {donnees.description?.length > 70 ? "..." : ""}
        </p>
        <div className="card-footer">
          <span className="card-price">
            {donnees.prix} <span className="currency">Ar</span>
          </span>
          <button
            type="button"
            className="card-action-btn"
            onClick={gererClicBouton}
            disabled={busy}
          >
            {busy ? "..." : mode === "marketplace" ? "Ajouter" : "Retirer"}
          </button>
        </div>
        {feedback && (
          <p
            className="card-feedback"
            style={{
              margin: "8px 0 0",
              fontSize: "0.75rem",
              color: "var(--mzk-accent-bright)",
            }}
          >
            {feedback}
          </p>
        )}
      </div>
    </div>
  );
}

export default AnnonceCard;
