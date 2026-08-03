import { useState, useEffect } from 'react';
import '../styles/StudentDashboard.css';

const StudentDashboardPage = () => {
  const [profile, setProfile] = useState(null);
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [profileRes, ordersRes] = await Promise.all([
        fetch('/api/learning/getprofile.php', { credentials: 'include' }),
        fetch('/api/user/orders/getorders.php', { credentials: 'include' })
      ]);
      const profileData = await profileRes.json();
      const ordersData = await ordersRes.json();
      if (profileData.success) {
        setProfile(profileData.profile);
      }
      if (ordersData.success) {
        setCommandes(ordersData.commandes);
      }
    } catch (err) {
      console.error("Erreur lors du chargement du tableau de bord :", err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelivery = async (idCommande) => {
    if (!window.confirm("Confirmez-vous avoir reçu votre colis ? Cette action est irréversible.")) return;
    try {
      const response = await fetch('/api/user/orders/confirm_delivery.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_commande: idCommande }),
        credentials: 'include'
      });
      const data = await response.json();
      if (data.success) {
        setCommandes(prev => prev.map(order => 
          order.id_commande === idCommande ? { ...order, statut: 'Livre' } : order
        ));
      } else {
        alert(data.error || "Une erreur est survenue lors de la validation.");
      }
    } catch (err) {
      console.error("Erreur confirmation livraison:", err);
      alert("Erreur serveur.");
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <span>Chargement de votre progression...</span>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* En-tête de page : titre + email utilisateur */}
      <header className="dashboard-topbar">
        <div className="topbar-title">
          <h1>Tableau de bord</h1>
          <p className="topbar-subtitle">Suivez votre progression et gérez vos commandes</p>
        </div>
        <div className="topbar-user">
          <span className="user-email">{profile?.email}</span>
        </div>
      </header>

      {/* KPI XP, pas une carte massive */}
      <div className="xp-kpi-bar">
        <div className="xp-kpi-main">
          <span className="xp-kpi-label">Score total</span>
          <div className="xp-kpi-value">
            {profile?.total_xp || 0}
            <span className="xp-kpi-unit">XP</span>
          </div>
        </div>
        <div className="xp-kpi-stats">
          <div className="kpi-stat">
            <span className="kpi-stat-value">{profile?.badges?.length || 0}</span>
            <span className="kpi-stat-label">Badges</span>
          </div>
          <div className="kpi-stat-divider"></div>
          <div className="kpi-stat">
            <span className="kpi-stat-value">{profile?.historique?.length || 0}</span>
            <span className="kpi-stat-label">Activités</span>
          </div>
          <div className="kpi-stat-divider"></div>
          <div className="kpi-stat">
            <span className="kpi-stat-value">{commandes.length}</span>
            <span className="kpi-stat-label">Commandes</span>
          </div>
        </div>
      </div>

      {/* Grille asymétrique : 2/3 contenu principal, 1/3 sidebar */}
      <div className="dashboard-grid">
        {/* Colonne principale : Historique + Commandes */}
        <div className="dashboard-main">
          {/* Historique d'apprentissage en timeline verticale */}
          <section className="dashboard-section">
            <div className="section-header">
              <h2>Historique d'apprentissage</h2>
              <span className="section-count">
                {profile?.historique?.length || 0} activité{profile?.historique?.length > 1 ? 's' : ''}
              </span>
            </div>

            {!profile?.historique || profile.historique.length === 0 ? (
              <div className="empty-state">
                <p>Aucune activité récente enregistrée.</p>
              </div>
            ) : (
              <div className="activity-timeline">
                {profile.historique.map((hist, index) => (
                  <div key={index} className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <div className="timeline-main">
                        <span className="timeline-reason">{hist.motif}</span>
                        <time className="timeline-date">
                          {new Date(hist.date_gain).toLocaleDateString('fr-FR')}
                        </time>
                      </div>
                      <span className="timeline-xp">+{hist.xp_gagne} XP</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Commandes récentes intégrées */}
          <section className="dashboard-section">
            <div className="section-header">
              <h2>Commandes récentes</h2>
              <span className="section-count">
                {commandes.length} commande{commandes.length > 1 ? 's' : ''}
              </span>
            </div>

            {commandes.length === 0 ? (
              <div className="empty-state">
                <p>Vous n'avez passé aucune commande pour le moment.</p>
              </div>
            ) : (
              <div className="orders-list">
                {commandes.map((order) => (
                  <div key={order.id_commande} className="order-row">
                    <div className="order-info">
                      <div className="order-id-row">
                        <span className="order-number">#{order.id_commande}</span>
                        <time className="order-date">
                          {new Date(order.date_commande).toLocaleDateString('fr-FR')}
                        </time>
                      </div>
                      <span className={`order-status status-${order.statut.toLowerCase()}`}>
                        {order.statut === 'Expedie' ? 'Expédiée' : 
                         order.statut === 'Livre' ? 'Livré' : 
                         order.statut === 'Annule' ? 'Annulé' : 'En attente'}
                      </span>
                    </div>
                    <div className="order-actions">
                      <span className="order-total">{order.total} Ar</span>
                      {order.statut === 'Expedie' && (
                        <button 
                          className="action-btn"
                          onClick={() => handleConfirmDelivery(order.id_commande)}
                        >
                          Confirmer
                        </button>
                      )}
                      {order.statut === 'Livre' && (
                        <span className="status-done">Terminé</span>
                      )}
                      {order.statut === 'En attente' && (
                        <span className="status-wait">En cours</span>
                      )}
                      {order.statut === 'Annule' && (
                        <span className="status-cancel">Annulée</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Colonne latérale : Badges en grille compacte */}
        <aside className="dashboard-sidebar">
          <section className="dashboard-section sidebar-section">
            <div className="section-header">
              <h2>Vos trophées</h2>
              <span className="section-count">
                {profile?.badges?.length || 0}
              </span>
            </div>

            {!profile?.badges || profile.badges.length === 0 ? (
              <div className="empty-state compact">
                <p>Pas encore de badges.</p>
                <span className="empty-hint">Terminez votre premier cours !</span>
              </div>
            ) : (
              <div className="badges-grid">
                {profile.badges.map((badge, index) => (
                  <div key={index} className="badge-card">
                    <div className="badge-icon">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <circle cx="12" cy="8" r="6"/>
                        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
                      </svg>
                    </div>
                    <div className="badge-content">
                      <h3>{badge.nom_badge}</h3>
                      <time>{new Date(badge.date_obtention).toLocaleDateString('fr-FR')}</time>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};

export default StudentDashboardPage;