import { useEffect, useState } from "react";
import "../../styles/AdminUsers.css";
import { useWebSocket } from "../../context/WebSocketContext";

function UsersPage() {
  const { emit } = useWebSocket();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [filterStatut, setFilterStatut] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });

  // Modal reinitialisation mot de passe
  const [resetUser, setResetUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const fetchRoles = async () => {
    try {
      const response = await fetch("/api/admin/users/getroles.php", {
        method: "GET",
        credentials: "include",
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success && Array.isArray(data.roles)) {
          setRoles(data.roles);
        }
      }
    } catch (err) {
      console.error("Erreur chargement roles:", err);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (filterRole) params.set("id_role", filterRole);
      if (filterStatut) params.set("statut", filterStatut);

      const url = `/api/admin/users/getusers.php${params.toString() ? "?" + params.toString() : ""}`;
      const response = await fetch(url, {
        method: "GET",
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        const liste = Array.isArray(data.users) ? data.users : [];
        setUsers(liste);
      }
    } catch (err) {
      console.error("Erreur recuperation utilisateurs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchUsers();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleResetFilters = (e) => {
    e.preventDefault();
    setSearch("");
    setFilterRole("");
    setFilterStatut("");
    setTimeout(() => fetchUsers(), 0);
  };

  const changerStatut = async (idUtilisateur, nouveauStatut) => {
    const labels = {
      actif: "reactiver",
      suspendu: "suspendre",
      banni: "bannir",
    };
    if (!window.confirm(`Voulez-vous vraiment ${labels[nouveauStatut] || "modifier"} ce compte ?`)) {
      return;
    }
    try {
      const response = await fetch("/api/admin/users/updateuserstatus.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_utilisateur: idUtilisateur,
          statut_compte: nouveauStatut,
        }),
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id_utilisateur === idUtilisateur
              ? { ...u, statut_compte: nouveauStatut }
              : u
          )
        );
        setMessage({ text: data.message || "Statut mis a jour", type: "success" });
        try {
          emit("admin:user_updated", {
            id_utilisateur: idUtilisateur,
            statut_compte: nouveauStatut,
            type: "status",
          });
        } catch (_) {}
      } else {
        setMessage({ text: data.error || "Impossible de modifier le statut", type: "error" });
      }
    } catch (err) {
      setMessage({ text: "Erreur serveur", type: "error" });
    }
  };

  const changerRole = async (idUtilisateur, nouvelIdRole) => {
    if (!window.confirm("Voulez-vous vraiment modifier le role de cet utilisateur ?")) {
      return;
    }
    try {
      const response = await fetch("/api/admin/users/updateuserrole.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_utilisateur: idUtilisateur,
          id_role: nouvelIdRole,
        }),
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success) {
        const roleTrouve = roles.find((r) => r.id_role === nouvelIdRole);
        setUsers((prev) =>
          prev.map((u) =>
            u.id_utilisateur === idUtilisateur
              ? {
                  ...u,
                  id_role: nouvelIdRole,
                  libelle_role: roleTrouve?.libelle_role || u.libelle_role,
                }
              : u
          )
        );
        setMessage({ text: data.message || "Role mis a jour", type: "success" });
        try {
          emit("admin:user_updated", {
            id_utilisateur: idUtilisateur,
            id_role: nouvelIdRole,
            type: "role",
          });
        } catch (_) {}
      } else {
        setMessage({ text: data.error || "Impossible de modifier le role", type: "error" });
      }
    } catch (err) {
      setMessage({ text: "Erreur serveur", type: "error" });
    }
  };

  const openResetModal = (user) => {
    setResetUser(user);
    setNewPassword("");
  };

  const closeResetModal = () => {
    setResetUser(null);
    setNewPassword("");
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetUser) return;

    if (newPassword.length < 8) {
      setMessage({ text: "Le mot de passe doit contenir au moins 8 caracteres", type: "error" });
      return;
    }

    setResetLoading(true);
    try {
      const response = await fetch("/api/admin/users/resetuserpassword.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_utilisateur: resetUser.id_utilisateur,
          nouveau_mdp: newPassword,
        }),
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setMessage({
          text: data.message || "Mot de passe reinitialise",
          type: "success",
        });
        closeResetModal();
      } else {
        setMessage({ text: data.error || "Impossible de reinitialiser le mot de passe", type: "error" });
      }
    } catch (err) {
      setMessage({ text: "Erreur serveur", type: "error" });
    } finally {
      setResetLoading(false);
    }
  };

  const statutLabel = (statut) => {
    if (statut === "actif") return "Actif";
    if (statut === "suspendu") return "Suspendu";
    if (statut === "banni") return "Banni";
    return statut;
  };

  return (
    <div className="admin-users-container">
      <header className="admin-page-header">
        <div className="header-content">
          <h1>Gestion des utilisateurs</h1>
          <p className="header-subtitle">
            Recherchez, filtrez et moderez les comptes de la communaute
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
          <label htmlFor="search-email">Recherche</label>
          <input
            id="search-email"
            type="text"
            className="filter-input"
            placeholder="Email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label htmlFor="filter-role">Role</label>
          <select
            id="filter-role"
            className="filter-select"
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
          >
            <option value="">Tous</option>
            {Array.isArray(roles) &&
              roles.map((r) => (
                <option key={r.id_role} value={r.id_role}>
                  {r.libelle_role}
                </option>
              ))}
          </select>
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
            <option value="suspendu">Suspendu</option>
            <option value="banni">Banni</option>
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
          <span>Chargement des utilisateurs...</span>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Email</th>
                <th>XP</th>
                <th>Role</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {!Array.isArray(users) || users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-table">
                    Aucun utilisateur trouve.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id_utilisateur}>
                    <td>#{user.id_utilisateur}</td>
                    <td className="email-cell">{user.email}</td>
                    <td className="xp-cell">{user.total_xp ?? 0}</td>
                    <td>
                      <select
                        className="inline-select"
                        value={user.id_role}
                        onChange={(e) =>
                          changerRole(user.id_utilisateur, parseInt(e.target.value, 10))
                        }
                      >
                        {Array.isArray(roles) &&
                          roles.map((r) => (
                            <option key={r.id_role} value={r.id_role}>
                              {r.libelle_role}
                            </option>
                          ))}
                      </select>
                    </td>
                    <td>
                      <span className={`status-badge status-${user.statut_compte}`}>
                        {statutLabel(user.statut_compte)}
                      </span>
                    </td>
                    <td>
                      <div className="actions-buttons-group">
                        {user.statut_compte !== "actif" && (
                          <button
                            type="button"
                            className="btn-admin btn-success"
                            onClick={(e) => {
                              e.preventDefault();
                              changerStatut(user.id_utilisateur, "actif");
                            }}
                          >
                            Activer
                          </button>
                        )}
                        {user.statut_compte !== "suspendu" && (
                          <button
                            type="button"
                            className="btn-admin btn-warning"
                            onClick={(e) => {
                              e.preventDefault();
                              changerStatut(user.id_utilisateur, "suspendu");
                            }}
                          >
                            Suspendre
                          </button>
                        )}
                        {user.statut_compte !== "banni" && (
                          <button
                            type="button"
                            className="btn-admin btn-danger"
                            onClick={(e) => {
                              e.preventDefault();
                              changerStatut(user.id_utilisateur, "banni");
                            }}
                          >
                            Bannir
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn-admin btn-success"
                          onClick={(e) => {
                            e.preventDefault();
                            openResetModal(user);
                          }}
                        >
                          MDP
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

      {/* Modal reinitialisation mot de passe */}
      {resetUser && (
        <div
          className="admin-modal-overlay"
          onClick={(e) => {
            e.preventDefault();
            closeResetModal();
          }}
        >
          <div
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-header">
              <h3>Reinitialiser le mot de passe</h3>
              <button
                type="button"
                className="notification-close"
                onClick={(e) => {
                  e.preventDefault();
                  closeResetModal();
                }}
              >
                Fermer
              </button>
            </div>
            <p className="admin-modal-subtitle">
              Compte : <strong>{resetUser.email}</strong>
            </p>
            <form onSubmit={handleResetPassword}>
              <div className="filter-group" style={{ marginBottom: "20px" }}>
                <label htmlFor="new-password">Nouveau mot de passe</label>
                <input
                  id="new-password"
                  type="text"
                  className="filter-input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 caracteres"
                  required
                  minLength={8}
                  autoFocus
                />
              </div>
              <div className="filter-actions">
                <button type="submit" className="btn-filter" disabled={resetLoading}>
                  {resetLoading ? "Enregistrement..." : "Enregistrer"}
                </button>
                <button
                  type="button"
                  className="btn-filter-reset"
                  onClick={(e) => {
                    e.preventDefault();
                    closeResetModal();
                  }}
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UsersPage;
