import '../styles/AnnonceCard.css';

function AnnonceCard({ donnees, mode = "marketplace", onActionSuccess }) {
    const imageSource = donnees.image ? `/uploads/${donnees.image}` : "/placeholder-instrument.jpg";

    const gererClicBouton = async () => {
        if (mode === "marketplace") {
            // --- AJOUTER AU PANIER ---
            try {
                const reponse = await fetch("/api/user/panier/addtocart.php", {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id_annonce: donnees.id_annonce }),
                    credentials: 'include'
                });
                const data = await reponse.json();

                if (reponse.ok) {
                    alert(data.message || "Instrument ajouté au panier !");
                } else {
                    alert(data.error || "Une erreur est survenue.");
                }
            } catch (err) {
                alert("Impossible de joindre le serveur.");
            }
        } else if (mode === "panier") {
            // --- RETIRER DU PANIER ---
            if (!window.confirm("Retirer cet instrument du panier ?")) return;

            try {
                const reponse = await fetch("/api/user/panier/removefromcart.php", {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id_panier: donnees.id_panier }),
                    credentials: 'include'
                });
                const data = await reponse.json();

                if (reponse.ok) {
                    // On prévient le composant Panier.js que l'élément a été supprimé pour qu'il mette à jour son tableau
                    if (onActionSuccess) onActionSuccess(donnees.id_panier);
                } else {
                    alert(data.error || "Une erreur est survenue.");
                }
            } catch (err) {
                alert("Erreur de connexion au serveur.");
            }
        }
    };

    return (
        <div className="annonce-card">
            <div className="card-image">
                <img src={imageSource} alt={donnees.titre} />
            </div>
            <div className="card-content">
                <span className="category-badge">Instrument</span>
                <h4 title={donnees.titre}>{donnees.titre}</h4>
                
                <p className="description">
                    {donnees.description}
                </p>

                <p className="price">
                    {donnees.prix} <span>Ar</span>
                </p>

                {/* Le bouton change de texte et de style CSS selon le mode */}
                <button 
                    className={`card-action-btn ${mode === 'panier' ? 'btn-danger' : 'btn-primary'}`} 
                    onClick={gererClicBouton}
                >
                    {mode === 'marketplace' ? 'Ajouter au panier' : 'Retirer'}
                </button>
            </div>
        </div>
    );
}

export default AnnonceCard;