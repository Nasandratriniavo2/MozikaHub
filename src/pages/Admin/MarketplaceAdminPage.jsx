import { useEffect, useState } from "react";
import "../../styles/AdminMarketplace.css";

function MarketplaceAdminPage() {
  const [annonces, setAnnonces] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState("");
  const [filterCategorie, setFilterCategorie] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories.php", {
        method: "GET",
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success && Array.isArray(data.categories)) {
          setCategories(data.categories);
        }
      }
    } catch (err) {
      console.error("Erreur chargement categories:", err);
    }
  };

  const fetchAnnonces = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (filterStatut) params.set("statut", filterStatut);
      if (filterCategorie) params.set("id_categorie", filterCategorie);

      const url = `/api/admin/marketplace/getannoncesadmin.php${
        params.toString() ? "?" + params.toString() : ""
      }`;
      const response = await fetch(url, {
        method: "GET",
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        const liste = Array.isArray(data.annonces) ? data.annonces : [];
        setAnnonces(liste);
      }
    } catch (err) {
      console.error("Erreur recuperation annonces:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchAnnonces();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchAnnonces();
  };

  const handleResetFilters = (e) => {
    e.preventDefault();
    setSearch("");
    setFilterStatut("");
    setFilterCategorie("");
    setTimeout(() => fetchAnnonces(), 0);
  };

  const changerStatutAnnonce = async (idAnnonce, nouveauStatut) => {
    const labels = {
      disponible: "reactiver",
      masquee: "masquer",
    };
    if (
      !window.confirm(
        `Voulez-vous vraiment ${labels[nouveauStatut] || "modifier"} cette annonce ?`
      )
    ) {
      return;
    }
    try {
      const response = await fetch("/api/admin/marketplace/updateannoncestatus.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_annonce: idAnnonce,
          statut_annonce: nouveauStatut,
        }),
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setAnnonces((prev) =>
          prev.map((a) =>
            a.id_annonce === idAnnonce ? { ...a, statut_annonce: nouveauStatut } : a
          )
        );
        setMessage({ text: data.message || "Statut mis a jour", type: "success" });
      } else {
        setMessage({ text: data.error || "Impossible de modifier le statut", type: "error" });
      }
    } catch (err) {
      setMessage({ text: "Erreur serveur", type: "error" });
    }
  };

  const supprimerAnnonce = async (idAnnonce, titre) => {
    if (
      !window.confirm(
        `Supprimer definitivement l'annonce "${titre}" ? Cette action est irreversible.`
      )
    ) {
      return;
    }
    try {
      const response = await fetch("/api/admin/marketplace/deleteannonceadmin.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_annonce: idAnnonce }),
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setAnnonces((prev) => prev.filter((a) => a.id_annonce !== idAnnonce));
        setMessage({ text: data.message || "Annonce supprimee", type: "success" });
      } else {
        setMessage({ text: data.error || "Impossible de supprimer l'annonce", type: "error" });
      }
    } catch (err) {
      setMessage({ text: "Erreur serveur", type: "error" });
    }
  };

  const statutLabel = (statut) => {
    if (statut === "disponible") return "Disponible";
    if (statut === "reserve") return "Reservee";
    if (statut === "vendu") return "Vendue";
    if (statut === "masquee") return "Masquee";
    return statut;
  };

  const excerpt = (texte, longueur) => {
    if (!texte) return "";
    return texte.length > longueur ? texte.substring(0, longueur) + "..." : texte;
  };

  return (
    <div className="admin-marketplace-container">
      <header className="admin-page-header">
        <div className="header-content">
          <h1>Gestion de la marketplace</h1>
          <p className="header-subtitle">
            Moderez les annonces et articles de la communaute
          </p>
        </div>
      </header>

      {message.text && (
        <div className={`admin-notification ${message.type}`}>
          <span>{message.text}</span>
          <button
            type="button"
            className="notification-close"
            onClick={(e) => {
              e.preventDefault();
              setMessage({ text: "", type: "" });
            }}
          >
            Fermer
          </button>
        </div>
      )}

      <form className="admin-filters" onSubmit={handleSearch}>
        <div className="filter-group">
          <label htmlFor="search-annonce">Recherche</label>
          <input
            id="search-annonce"
            type="text"
            className="filter-input"
            placeholder="Titre ou description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label htmlFor="filter-statut">Statut</label>
          <select
            id="filter-statut"
            className="filter-select"
            value={filterStatut}
            onChange={(e) => setFilterStatut(e.target.value)}
          >
            <option value="">Tous</option>
            <option value="disponible">Disponible</option>
            <option value="reserve">Reservee</option>
            <option value="vendu">Vendue</option>
            <option value="masquee">Masquee</option>
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="filter-cat">Categorie</label>
          <select
            id="filter-cat"
            className="filter-select"
            value={filterCategorie}
            onChange={(e) => setFilterCategorie(e.target.value)}
          >
            <option value="">Toutes</option>
            {Array.isArray(categories) &&
              categories.map((c) => (
                <option key={c.id_categorie} value={c.id_categorie}>
                  {c.nom_categorie}
                </option>
              ))}
          </select>
        </div>
        <div className="filter-actions">
          <button type="submit" className="btn-filter">
            Filtrer
          </button>
          <button type="button" className="btn-filter-reset" onClick={handleResetFilters}>
            Reinitialiser
          </button>
        </div>
      </form>

      {loading ? (
        <div className="admin-loading">
          <div className="loading-spinner"></div>
          <span>Chargement des annonces...</span>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Image</th>
                <th>Titre / Description</th>
                <th>Prix</th>
                <th>Vendeur</th>
                <th>Categorie</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {!Array.isArray(annonces) || annonces.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-table">
                    Aucune annonce trouvee.
                  </td>
                </tr>
              ) : (
                annonces.map((annonce) => (
                  <tr key={annonce.id_annonce}>
                    <td>#{annonce.id_annonce}</td>
                    <td>
                      {annonce.image ? (
                        <img
                          src={`/uploads/${annonce.image}`}
                          alt={annonce.titre}
                          className="table-thumb"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/placeholder-instrument.jpg";
                          }}
                        />
                      ) : (
                        <div className="table-thumb-empty">Aucune image</div>
                      )}
                    </td>
                    <td className="title-cell">
                      <span className="course-title">{annonce.titre}</span>
                      {annonce.description && (
                        <span className="course-desc">{excerpt(annonce.description, 60)}</span>
                      )}
                    </td>
                    <td className="price-cell">
                      {annonce.prix} <span className="currency">Ar</span>
                    </td>
                    <td className="email-cell">{annonce.email_vendeur}</td>
                    <td>{annonce.nom_categorie}</td>
                    <td>
                      <span className={`status-badge status-${annonce.statut_annonce}`}>
                        {statutLabel(annonce.statut_annonce)}
                      </span>
                    </td>
                    <td>
                      <div className="actions-buttons-group">
                        {annonce.statut_annonce === "masquee" ? (
                          <button
                            type="button"
                            className="btn-admin btn-success"
                            onClick={(e) => {
                              e.preventDefault();
                              changerStatutAnnonce(annonce.id_annonce, "disponible");
                            }}
                          >
                            Reactiver
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-admin btn-warning"
                            onClick={(e) => {
                              e.preventDefault();
                              changerStatutAnnonce(annonce.id_annonce, "masquee");
                            }}
                          >
                            Masquer
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-admin btn-danger"
                          onClick={(e) => {
                            e.preventDefault();
                            supprimerAnnonce(annonce.id_annonce, annonce.titre);
                          }}
                        >
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default MarketplaceAdminPage;
