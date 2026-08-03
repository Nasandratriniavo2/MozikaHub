import { useEffect, useState } from "react";
import "../../styles/AdminCourses.css";
import { useWebSocket } from "../../context/WebSocketContext";

function CoursesPage() {
  const { emit } = useWebSocket();

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCategorie, setFilterCategorie] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });
  const [activeTab, setActiveTab] = useState("courses");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    titre_cours: "",
    id_categorie: "",
    niveau: "Debutant",
    description_cours: "",
    xp_gagne: 50,
    lecons: [{ titre_lecon: "", contenu_lecon: "" }],
  };
  const [form, setForm] = useState(emptyForm);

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

  const fetchCourses = async (overrideSearch, overrideCat) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      const q = overrideSearch !== undefined ? overrideSearch : search;
      const cat = overrideCat !== undefined ? overrideCat : filterCategorie;
      if (String(q).trim()) params.set("q", String(q).trim());
      if (cat) params.set("id_categorie", cat);

      const url = `/api/admin/courses/getcoursesadmin.php${
        params.toString() ? "?" + params.toString() : ""
      }`;
      const response = await fetch(url, {
        method: "GET",
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        const liste = Array.isArray(data.courses) ? data.courses : [];
        setCourses(liste);
      }
    } catch (err) {
      console.error("Erreur recuperation cours:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchCourses();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCourses();
  };

  const handleResetFilters = (e) => {
    e.preventDefault();
    setSearch("");
    setFilterCategorie("");
    fetchCourses("", "");
  };

  const updateFormField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateLecon = (index, field, value) => {
    setForm((prev) => {
      const lecons = [...prev.lecons];
      lecons[index] = { ...lecons[index], [field]: value };
      return { ...prev, lecons };
    });
  };

  const addLeconRow = () => {
    setForm((prev) => ({
      ...prev,
      lecons: [...prev.lecons, { titre_lecon: "", contenu_lecon: "" }],
    }));
  };

  const removeLeconRow = (index) => {
    setForm((prev) => ({
      ...prev,
      lecons:
        prev.lecons.length <= 1
          ? prev.lecons
          : prev.lecons.filter((_, i) => i !== index),
    }));
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    if (!form.titre_cours.trim() || !form.id_categorie) {
      setMessage({
        text: "Titre et categorie sont obligatoires",
        type: "error",
      });
      return;
    }
    setSaving(true);
    try {
      const payload = {
        titre_cours: form.titre_cours.trim(),
        id_categorie: form.id_categorie,
        niveau: form.niveau,
        description_cours: form.description_cours.trim(),
        xp_gagne: Number(form.xp_gagne) || 50,
        lecons: form.lecons
          .filter((l) => l.titre_lecon.trim() && l.contenu_lecon.trim())
          .map((l, i) => ({
            titre_lecon: l.titre_lecon.trim(),
            contenu_lecon: l.contenu_lecon.trim(),
            ordre_lecon: i + 1,
          })),
      };

      const response = await fetch("/api/admin/courses/addcourse.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setMessage({ text: data.message || "Cours cree", type: "success" });
        setShowForm(false);
        setForm(emptyForm);
        await fetchCourses();
        try {
          emit("admin:moderation", {
            type: "course_created",
            id_cours: data.id_cours,
            titre_cours: payload.titre_cours,
          });
        } catch (_) {}
      } else {
        setMessage({
          text: data.error || "Impossible de creer le cours",
          type: "error",
        });
      }
    } catch (err) {
      setMessage({ text: "Erreur serveur", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const supprimerCours = async (idCours, titre) => {
    if (
      !window.confirm(
        `Supprimer definitivement le cours "${titre}" et toutes ses lecons ? Cette action est irreversible.`
      )
    ) {
      return;
    }
    try {
      const response = await fetch("/api/admin/courses/deletecourse.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_cours: idCours }),
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setCourses((prev) => prev.filter((c) => c.id_cours !== idCours));
        setMessage({ text: data.message || "Cours supprime", type: "success" });
        try {
          emit("admin:moderation", {
            type: "course_deleted",
            id_cours: idCours,
          });
        } catch (_) {}
      } else {
        setMessage({
          text: data.error || "Impossible de supprimer le cours",
          type: "error",
        });
      }
    } catch (err) {
      setMessage({ text: "Erreur serveur", type: "error" });
    }
  };

  const supprimerCategorie = async (idCategorie, nom) => {
    if (
      !window.confirm(
        `Supprimer la categorie "${nom}" ? Elle ne doit contenir aucun cours ni annonce.`
      )
    ) {
      return;
    }
    try {
      const response = await fetch("/api/admin/courses/deletecategory.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_categorie: idCategorie }),
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setCategories((prev) =>
          prev.filter((c) => c.id_categorie !== idCategorie)
        );
        setMessage({
          text: data.message || "Categorie supprimee",
          type: "success",
        });
      } else {
        setMessage({
          text: data.error || "Impossible de supprimer la categorie",
          type: "error",
        });
      }
    } catch (err) {
      setMessage({ text: "Erreur serveur", type: "error" });
    }
  };

  return (
    <div className="admin-courses-container">
      <header className="admin-page-header">
        <div className="header-content">
          <h1>Gestion des cours</h1>
          <p className="header-subtitle">
            Moderez le catalogue de l'academie et les categories
          </p>
        </div>
        {activeTab === "courses" && (
          <button
            type="button"
            className="btn-primary-admin"
            onClick={() => setShowForm((v) => !v)}
          >
            {showForm ? "Fermer le formulaire" : "Nouveau cours"}
          </button>
        )}
      </header>

      {message.text && (
        <div className={`admin-notification ${message.type}`}>
          <span>{message.text}</span>
          <button
            type="button"
            className="notification-close"
            onClick={() => setMessage({ text: "", type: "" })}
          >
            Fermer
          </button>
        </div>
      )}

      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab ${activeTab === "courses" ? "active" : ""}`}
          onClick={() => setActiveTab("courses")}
        >
          Cours
          <span className="tab-count">
            {Array.isArray(courses) ? courses.length : 0}
          </span>
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === "categories" ? "active" : ""}`}
          onClick={() => setActiveTab("categories")}
        >
          Categories
          <span className="tab-count">
            {Array.isArray(categories) ? categories.length : 0}
          </span>
        </button>
      </div>

      {activeTab === "courses" && (
        <>
          {showForm && (
            <form className="course-create-form" onSubmit={handleAddCourse}>
              <h2 className="form-title">Creer un cours</h2>

              <div className="form-grid">
                <div className="filter-group">
                  <label htmlFor="titre_cours">Titre</label>
                  <input
                    id="titre_cours"
                    className="filter-input"
                    value={form.titre_cours}
                    onChange={(e) =>
                      updateFormField("titre_cours", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="filter-group">
                  <label htmlFor="id_categorie">Categorie</label>
                  <select
                    id="id_categorie"
                    className="filter-select"
                    value={form.id_categorie}
                    onChange={(e) =>
                      updateFormField("id_categorie", e.target.value)
                    }
                    required
                  >
                    <option value="">Choisir...</option>
                    {categories.map((cat) => (
                      <option key={cat.id_categorie} value={cat.id_categorie}>
                        {cat.nom_categorie}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="filter-group">
                  <label htmlFor="niveau">Niveau</label>
                  <select
                    id="niveau"
                    className="filter-select"
                    value={form.niveau}
                    onChange={(e) => updateFormField("niveau", e.target.value)}
                  >
                    <option value="Debutant">Debutant</option>
                    <option value="Intermediaire">Intermediaire</option>
                    <option value="Avance">Avance</option>
                  </select>
                </div>

                <div className="filter-group">
                  <label htmlFor="xp_gagne">XP gagne</label>
                  <input
                    id="xp_gagne"
                    type="number"
                    min="0"
                    className="filter-input"
                    value={form.xp_gagne}
                    onChange={(e) =>
                      updateFormField("xp_gagne", e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="filter-group full-width">
                <label htmlFor="description_cours">Description</label>
                <textarea
                  id="description_cours"
                  className="filter-textarea"
                  rows={3}
                  value={form.description_cours}
                  onChange={(e) =>
                    updateFormField("description_cours", e.target.value)
                  }
                />
              </div>

              <div className="lecons-block">
                <div className="lecons-header">
                  <h3>Lecons (optionnel)</h3>
                  <button
                    type="button"
                    className="btn-filter-reset"
                    onClick={addLeconRow}
                  >
                    Ajouter une lecon
                  </button>
                </div>

                {form.lecons.map((lecon, index) => (
                  <div key={index} className="lecon-row">
                    <div className="filter-group">
                      <label>Titre lecon {index + 1}</label>
                      <input
                        className="filter-input"
                        value={lecon.titre_lecon}
                        onChange={(e) =>
                          updateLecon(index, "titre_lecon", e.target.value)
                        }
                      />
                    </div>
                    <div className="filter-group full-width">
                      <label>Contenu</label>
                      <textarea
                        className="filter-textarea"
                        rows={3}
                        value={lecon.contenu_lecon}
                        onChange={(e) =>
                          updateLecon(index, "contenu_lecon", e.target.value)
                        }
                      />
                    </div>
                    {form.lecons.length > 1 && (
                      <button
                        type="button"
                        className="btn-admin btn-danger"
                        onClick={() => removeLeconRow(index)}
                      >
                        Retirer
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-filter-reset"
                  onClick={() => {
                    setShowForm(false);
                    setForm(emptyForm);
                  }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn-filter"
                  disabled={saving}
                >
                  {saving ? "Enregistrement..." : "Enregistrer le cours"}
                </button>
              </div>
            </form>
          )}

          <form className="admin-filters" onSubmit={handleSearch}>
            <div className="filter-group">
              <label htmlFor="search-course">Recherche</label>
              <input
                id="search-course"
                type="text"
                className="filter-input"
                placeholder="Titre du cours..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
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
                  categories.map((cat) => (
                    <option key={cat.id_categorie} value={cat.id_categorie}>
                      {cat.nom_categorie}
                    </option>
                  ))}
              </select>
            </div>
            <div className="filter-actions">
              <button type="submit" className="btn-filter">
                Filtrer
              </button>
              <button
                type="button"
                className="btn-filter-reset"
                onClick={handleResetFilters}
              >
                Reinitialiser
              </button>
            </div>
          </form>

          {loading ? (
            <div className="admin-loading">Chargement des cours...</div>
          ) : (
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Cours</th>
                    <th>Categorie</th>
                    <th>Niveau</th>
                    <th>XP</th>
                    <th>Lecons</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {!Array.isArray(courses) || courses.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="empty-table">
                        Aucun cours trouve.
                      </td>
                    </tr>
                  ) : (
                    courses.map((c) => (
                      <tr key={c.id_cours}>
                        <td>#{c.id_cours}</td>
                        <td className="title-cell">
                          <span className="course-title">{c.titre_cours}</span>
                          {c.description_cours && (
                            <span className="course-desc">
                              {String(c.description_cours).slice(0, 80)}
                              {String(c.description_cours).length > 80
                                ? "..."
                                : ""}
                            </span>
                          )}
                        </td>
                        <td>{c.nom_categorie || "-"}</td>
                        <td>
                          <span
                            className={`level-badge ${String(
                              c.niveau || ""
                            )
                              .toLowerCase()
                              .normalize("NFD")
                              .replace(/[\u0300-\u036f]/g, "")}`}
                          >
                            {c.niveau || "-"}
                          </span>
                        </td>
                        <td className="xp-cell">+{c.xp_gagne ?? 0}</td>
                        <td className="center-cell">
                          {c.nb_lecons ?? c.lecons_count ?? "-"}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-admin btn-danger"
                            onClick={() =>
                              supprimerCours(c.id_cours, c.titre_cours)
                            }
                          >
                            Supprimer
                          </button>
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

      {activeTab === "categories" && (
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom de la categorie</th>
                <th>Cours associes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {!Array.isArray(categories) || categories.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-table">
                    Aucune categorie enregistree.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => {
                  const nbCours = Array.isArray(courses)
                    ? courses.filter(
                        (c) => Number(c.id_categorie) === Number(cat.id_categorie)
                      ).length
                    : 0;
                  return (
                    <tr key={cat.id_categorie}>
                      <td>#{cat.id_categorie}</td>
                      <td className="title-cell">{cat.nom_categorie}</td>
                      <td className="center-cell">{nbCours}</td>
                      <td>
                        <button
                          type="button"
                          className="btn-admin btn-danger"
                          disabled={nbCours > 0}
                          title={
                            nbCours > 0
                              ? "Supprimez d'abord les cours rattaches"
                              : "Supprimer la categorie"
                          }
                          onClick={() => {
                            if (nbCours === 0) {
                              supprimerCategorie(
                                cat.id_categorie,
                                cat.nom_categorie
                              );
                            }
                          }}
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default CoursesPage;