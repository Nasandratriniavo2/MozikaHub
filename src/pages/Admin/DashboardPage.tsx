import { useEffect, useState } from "react";
import "../../styles/AdminDashboard.css";

function AdminDashboard() {
    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading] = useState(true);

    // 1. Charger toutes les commandes
    const fetchCommandes = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/admin/getorders.php', {
                method: 'GET',
                credentials: 'include'
            });
            if (response.ok) {
                const data = await response.json();
                setCommandes(data || []);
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

    // 2. Modifier le statut (Livré ou Annulé)
    const changerStatut = async (idCommande, nouveauStatut) => {
        const actionText = nouveauStatut === 'Livre' ? "marquer comme livrée" : "annuler";
        if (!window.confirm(`Voulez-vous vraiment ${actionText} cette commande ?`)) return;

        try {
            const response = await fetch('/api/admin/updatestatus.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    id_commande: idCommande, 
                    statut: nouveauStatut 
                }),
                credentials: 'include'
            });

            if (response.ok) {
                // On met à jour l'état local pour changer le statut à l'écran sans recharger
                setCommandes(commandes.map(cmd => 
                    cmd.id_commande === idCommande ? { ...cmd, statut: nouveauStatut } : cmd
                ));
            } else {
                alert("Impossible de modifier le statut.");
            }
        } catch (err) {
            alert("Erreur serveur.");
        }
    };

    return (
        <div className="admin-dashboard-container">
            <h1>Dashboard Administration - MozikaHub</h1>
            <hr className="separator" />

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
                                            {/* Affichage des badges stylisés selon le statut */}
                                            <span className={`status-badge ${cmd.statut.toLowerCase().replace(' ', '-')}`}>
                                                {cmd.statut === 'Livre' ? 'Livré' : cmd.statut === 'Annule' ? 'Annulé' : 'En attente'}
                                            </span>
                                        </td>
                                        <td>
                                            {cmd.statut === 'En attente' ? (
                                                <div className="actions-buttons-group">
                                                    <button 
                                                        className="btn-admin btn-success"
                                                        onClick={() => changerStatut(cmd.id_commande, 'Livre')}
                                                    >
                                                        Livrer
                                                    </button>
                                                    <button 
                                                        className="btn-admin btn-danger"
                                                        onClick={() => changerStatut(cmd.id_commande, 'Annule')}
                                                    >
                                                        Annuler
                                                    </button>
                                                </div>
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