import { useEffect, useState } from "react";
import "../../styles/AdminForum.css";

function ForumAdminPage() {
  const [topics, setTopics] = useState([]);
  const [signalements, setSignalements] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState("");
  const [filterCategorie, setFilterCategorie] = useState("");
  const [filterSignalement, setFilterSignalement] = useState("en_attente");
  const [message, setMessage] = useState({ text: "", type: "" });
  const [activeTab, setActiveTab] = useState("topics");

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

  const fetchTopics = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (filterStatut) params.set("statut", filterStatut);
      if (filterCategorie) params.set("id_categorie", filterCategorie);

      const url = `/api/admin/forum/gettopicsadmin.php${
        params.toString() ? "?" + params.toString() : ""
      }`;
      const response = await fetch(url, {
        method: "GET",
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        const liste = Array.isArray(data.topics) ? data.topics : [];
        setTopics(liste);
      }
    } catch (err) {
      console.error("Erreur recuperation sujets:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSignalements = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterSignalement) params.set("statut", filterSignalement);

      const url = `/api/admin/forum/getsignalements.php${
        params.toString() ? "?" + params.toString() : ""
      }`;
      const response = await fetch(url, {
        method: "GET",
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        const liste = Array.isArray(data.signalements) ? data.signalements : [];
        setSignalements(liste);
      }
    } catch (err) {
      console.error("Erreur recuperation signalements:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    if (activeTab === "topics") {
      fetchTopics();
    } else {
      fetchSignalements();
    }
  }, [activeTab]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTopics();
  };

  const handleResetFilters = (e) => {
    e.preventDefault();
    setSearch("");
    setFilterStatut("");
    setFilterCategorie("");
    setTimeout(() => fetchTopics(), 0);
  };

  const changerStatutTopic = async (idTopic, nouveauStatut) => {
    const labels = {
      actif: "remettre en etat actif",
      epingle: "epingler",
      verrouille: "verrouiller",
    };
    if (
      !window.confirm(
        `Voulez-vous vraiment ${labels[nouveauStatut] || "modifier"} ce sujet ?`
      )
    ) {
      return;
    }
    try {
      const response = await fetch("/api/admin/forum/updatetopicstatus.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_topic: idTopic,
          statut_topic: nouveauStatut,
        }),
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setTopics((prev) =>
          prev.map((t) =>
            t.id_topic === idTopic ? { ...t, statut_topic: nouveauStatut } : t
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

  const supprimerTopic = async (idTopic, titre) => {
    if (
      !window.confirm(
        `Supprimer definitivement le sujet "${titre}" et toutes ses reponses ? Cette action est irreversible.`
      )
    ) {
      return;
    }
    try {
      const response = await fetch("/api/admin/forum/deletetopicadmin.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_topic: idTopic }),
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setTopics((prev) => prev.filter((t) => t.id_topic !== idTopic));
        setMessage({ text: data.message || "Sujet supprime", type: "success" });
      } else {
        setMessage({ text: data.error || "Impossible de supprimer le sujet", type: "error" });
      }
    } catch (err) {
      setMessage({ text: "Erreur serveur", type: "error" });
    }
  };

  const traiterSignalement = async (idSignalement, action) => {
    const labels = {
      rejeter: "rejeter ce signalement (conserver le message)",
      supprimer_message: "supprimer le message signale",
    };
    if (!window.confirm(`Voulez-vous vraiment ${labels[action] || "traiter"} ?`)) {
      return;
    }
    try {
      const response = await fetch("/api/admin/forum/traitersignalement.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_signalement: idSignalement,
          action: action,
        }),
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setMessage({ text: data.message || "Signalement traite", type: "success" });
        fetchSignalements();
      } else {
        setMessage({ text: data.error || "Impossible de traiter le signalement", type: "error" });
      }
    } catch (err) {
      setMessage({ text: "Erreur serveur", type: "error" });
    }
  };

  const statutLabel = (statut) => {
    if (statut === "actif") return "Actif";
    if (statut === "epingle") return "Epingle";
    if (statut === "verrouille") return "Verrouille";
    return statut;
  };

  const signalementStatutLabel = (statut) => {
    if (statut === "en_attente") return "En attente";
    if (statut === "traite") return "Traite";
    if (statut === "rejete") return "Rejete";
    return statut;
  };

  const excerpt = (texte, longueur) => {
    if (!texte) return "";
    return texte.length > longueur ? texte.substring(0, longueur) + "..." : texte;
  };

  const nbEnAttente = Array.isArray(signalements)
    ? signalements.filter((s) => s.statut === "en_attente").length
    : 0;

  return (
    <div className="admin-forum-container">
      <header className="admin-page-header">
        <div className="header-content">
          <h1>Gestion du forum</h1>
          <p className="header-subtitle">
            Moderez les discussions, sujets et signalements de la communaute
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

      {/* Onglets */}
      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab ${activeTab === "topics" ? "active" : ""}`}
          onClick={(e) => {
            e.preventDefault();
            setActiveTab("topics");
          }}
        >
          Sujets
          <span className="tab-count">{Array.isArray(topics) ? topics.length : 0}</span>
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === "signalements" ? "active" : ""}`}
          onClick={(e) => {
            e.preventDefault();
            setActiveTab("signalements");
          }}
        >
          Signalements
          <span className="tab-count">{nbEnAttente}</span>
        </button>
      </div>

      {/* ========== ONGLET SUJETS ========== */}
      {activeTab === "topics" && (
        <>
          <form className="admin-filters" onSubmit={handleSearch}>
            <div className="filter-group">
              <label htmlFor="search-topic">Recherche</label>
              <input
                id="search-topic"
                type="text"
                className="filter-input"
                placeholder="Titre du sujet..."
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
                <option value="actif">Actif</option>
                <option value="epingle">Epingle</option>
                <option value="verrouille">Verrouille</option>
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
              <span>Chargement des sujets...</span>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Titre / Auteur</th>
                    <th>Categorie</th>
                    <th>Reponses</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {!Array.isArray(topics) || topics.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="empty-table">
                        Aucun sujet trouve.
                      </td>
                    </tr>
                  ) : (
                    topics.map((topic) => (
                      <tr key={topic.id_topic}>
                        <td>#{topic.id_topic}</td>
                        <td className="topic-title-cell">
                          <span className="topic-title">{topic.titre_topic}</span>
                          <span className="topic-author">{topic.email_auteur}</span>
                        </td>
                        <td>{topic.nom_categorie || "Non classe"}</td>
                        <td className="center-cell">{topic.nb_reponses}</td>
                        <td>
                          <span className={`status-badge status-${topic.statut_topic}`}>
                            {statutLabel(topic.statut_topic)}
                          </span>
                        </td>
                        <td>
                          <div className="actions-buttons-group">
                            {topic.statut_topic === "verrouille" ? (
                              <button
                                type="button"
                                className="btn-admin btn-success"
                                onClick={(e) => {
                                  e.preventDefault();
                                  changerStatutTopic(topic.id_topic, "actif");
                                }}
                              >
                                Deverrouiller
                              </button>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="btn-admin btn-danger"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    changerStatutTopic(topic.id_topic, "verrouille");
                                  }}
                                >
                                  Verrouiller
                                </button>
                                {topic.statut_topic === "epingle" ? (
                                  <button
                                    type="button"
                                    className="btn-admin btn-warning"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      changerStatutTopic(topic.id_topic, "actif");
                                    }}
                                  >
                                    Desepingler
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="btn-admin btn-success"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      changerStatutTopic(topic.id_topic, "epingle");
                                    }}
                                  >
                                    Epingler
                                  </button>
                                )}
                              </>
                            )}
                            <button
                              type="button"
                              className="btn-admin btn-danger"
                              onClick={(e) => {
                                e.preventDefault();
                                supprimerTopic(topic.id_topic, topic.titre_topic);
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
        </>
      )}

      {/* ========== ONGLET SIGNALEMENTS ========== */}
      {activeTab === "signalements" && (
        <>
          <form
            className="admin-filters"
            onSubmit={(e) => {
              e.preventDefault();
              fetchSignalements();
            }}
          >
            <div className="filter-group">
              <label htmlFor="filter-sig">Statut du signalement</label>
              <select
                id="filter-sig"
                className="filter-select"
                value={filterSignalement}
                onChange={(e) => setFilterSignalement(e.target.value)}
              >
                <option value="">Tous</option>
                <option value="en_attente">En attente</option>
                <option value="traite">Traite</option>
                <option value="rejete">Rejete</option>
              </select>
            </div>
            <div className="filter-actions">
              <button type="submit" className="btn-filter">
                Filtrer
              </button>
            </div>
          </form>

          {loading ? (
            <div className="admin-loading">
              <div className="loading-spinner"></div>
              <span>Chargement des signalements...</span>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Message signale</th>
                    <th>Sujet</th>
                    <th>Auteur</th>
                    <th>Signale par</th>
                    <th>Motif</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {!Array.isArray(signalements) || signalements.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="empty-table">
                        Aucun signalement trouve.
                      </td>
                    </tr>
                  ) : (
                    signalements.map((sig) => (
                      <tr key={sig.id_signalement}>
                        <td>#{sig.id_signalement}</td>
                        <td className="topic-title-cell">
                          <span className="topic-title">
                            {excerpt(sig.contenu_message, 80)}
                          </span>
                          <span className="topic-author">
                            {new Date(sig.date_message).toLocaleDateString("fr-FR")}
                          </span>
                        </td>
                        <td>{sig.titre_topic}</td>
                        <td className="email-cell">{sig.email_auteur}</td>
                        <td className="email-cell">{sig.email_signaleur}</td>
                        <td>{sig.motif}</td>
                        <td>
                          <span className={`status-badge status-sig-${sig.statut}`}>
                            {signalementStatutLabel(sig.statut)}
                          </span>
                        </td>
                        <td>
                          {sig.statut === "en_attente" ? (
                            <div className="actions-buttons-group">
                              <button
                                type="button"
                                className="btn-admin btn-success"
                                onClick={(e) => {
                                  e.preventDefault();
                                  traiterSignalement(sig.id_signalement, "rejeter");
                                }}
                              >
                                Rejeter
                              </button>
                              <button
                                type="button"
                                className="btn-admin btn-danger"
                                onClick={(e) => {
                                  e.preventDefault();
                                  traiterSignalement(sig.id_signalement, "supprimer_message");
                                }}
                              >
                                Supprimer le message
                              </button>
                            </div>
                          ) : (
                            <span className="topic-author">Traite</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ForumAdminPage;
