import { useState, useEffect } from 'react';
import '../styles/StudentDashboard.css';

const StudentDashboardPage = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProfileData();
    }, []);

    const fetchProfileData = async () => {
        try {
            const response = await fetch('/api/learning/getprofile.php');
            const data = await response.json();
            if (data.success) {
                setProfile(data.profile);
            }
        } catch (err) {
            console.error("Erreur lors du chargement du profil :", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="dashboard-loading">Chargement de votre progression...</div>;
    }

    return (
        <div className="dashboard-container">
            {/* Section Profil & Score Global */}
            <div className="dashboard-header-box">
                <h2>Bienvenue, <span className="highlight-text">{profile?.email}</span> !</h2>
                <div className="xp-counter-card">
                    <span className="xp-title">SCORE TOTAL</span>
                    <div className="xp-display">{profile?.total_xp} <span className="xp-unit">XP</span></div>
                    <p className="xp-subtitle">Continuez à valider des cours pour débloquer de nouveaux badges !</p>
                </div>
            </div>

            <div className="dashboard-grid">
                {/* Section de gauche : Les Badges débloqués */}
                <div className="dashboard-section-card">
                    <h3> Vos Trophées & Badges</h3>
                    {profile?.badges.length === 0 ? (
                        <p className="empty-message">Vous n'avez pas encore débloqué de badges. Terminez votre premier cours pour commencer !</p>
                    ) : (
                        <div className="badges-grid">
                            {profile?.badges.map((badge, index) => (
                                <div key={index} className="badge-item-card">
                                    <div className="badge-icon-placeholder">🏅</div>
                                    <div className="badge-info">
                                        <h4>{badge.nom_badge}</h4>
                                        <span className="badge-date">
                                            Obtenu le {new Date(badge.date_obtention).toLocaleDateString('fr-FR')}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Section de droite : Historique des gains d'XP */}
                <div className="dashboard-section-card">
                    <h3>Historique d'apprentissage</h3>
                    {profile?.historique.length === 0 ? (
                        <p className="empty-message">Aucune activité récente enregistrée.</p>
                    ) : (
                        <div className="history-timeline">
                            {profile?.historique.map((hist, index) => (
                                <div key={index} className="history-row">
                                    <div className="history-main-info">
                                        <span className="history-motif">{hist.motif}</span>
                                        <span className="history-date">
                                            le {new Date(hist.date_gain).toLocaleDateString('fr-FR')} à {new Date(hist.date_gain).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                    <div className="history-xp-tag">+{hist.xp_gagne} XP</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentDashboardPage;