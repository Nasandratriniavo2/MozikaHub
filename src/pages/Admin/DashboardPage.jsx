import { useEffect, useState } from "react";
import "../../styles/AdminDashboard.css";

function AdminDashboard() {
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCommandes = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/orders/getorders.php', {
        method: 'GET',
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        
        // On s'assure d'extraire le tableau, même si l'API l'enrobe dans un objet
        const listeCommandes = Array.isArray(data) 
          ? data 
          : (data.commandes || data.data || []);

        setCommandes(listeCommandes);
      }
    } catch (err) {
      console.error("Erreur récupération commandes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommandes();
  }, []);

  const changerStatut = async (idCommande, nouveauStatut) => {
    const actionText = nouveauStatut === 'Expedie' ? "marquer comme expédiée" : "annuler";
    if (!window.confirm(`Voulez-vous vraiment ${actionText} cette commande ?`)) return;
    try {
      const response = await fetch('/api/admin/orders/updatestatus.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id_commande: idCommande, 
          statut: nouveauStatut 
        }),
        credentials: 'include'
      });
      if (response.ok) {
        setCommandes((prev) =>
          prev.map((cmd) =>
            cmd.id_commande === idCommande
              ? { ...cmd, statut: nouveauStatut }
              : cmd
          )
        );
      } else {
        alert("Impossible de modifier le statut.");
      }
    } catch (err) {
      alert("Erreur serveur.");
    }
  };

  return (
    <div className="admin-dashboard-container">
      <h1>Administration</h1>
      {loading ? (
        <div className="loading">Chargement des commandes...</div>
      ) : (
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID Commande</th>
                <th>Date</th>
                <th>Email Client</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {commandes.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-table">Aucune commande enregistrée.</td>
                </tr>
              ) : (
                commandes.map((cmd) => (
                  <tr key={cmd.id_commande}>
                    <td>#{cmd.id_commande}</td>
                    <td>{new Date(cmd.date_commande).toLocaleDateString()}</td>
                    <td>{cmd.email}</td>
                    <td>
                      <span className={`status-badge status-${cmd.statut.toLowerCase()}`}>
                        {cmd.statut === 'Expedie' ? 'Expédiée' : cmd.statut === 'Livre' ? 'Livré' : cmd.statut === 'Annule' ? 'Annulé' : 'En attente'}
                      </span>
                    </td>
                    <td>
                      {cmd.statut === 'En attente' ? (
                        <div className="actions-buttons-group">
                          <button 
                            className="btn-admin btn-success"
                            onClick={() => changerStatut(cmd.id_commande, 'Expedie')}
                          >
                            Expédier
                          </button>
                          <button 
                            className="btn-admin btn-danger"
                            onClick={() => changerStatut(cmd.id_commande, 'Annule')}
                          >
                            Annuler
                          </button>
                        </div>
                      ) : cmd.statut === 'Expedie' ? (
                        <span className="action-pending">En cours de livraison...</span>
                      ) : (
                        <span className="action-done">Traité</span>
                      )}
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

export default AdminDashboard;