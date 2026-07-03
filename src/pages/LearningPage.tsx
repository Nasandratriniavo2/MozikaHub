import React, { useState, useEffect } from 'react';
import '../styles/LearningPage.css';

const LearningPage = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCourse, setSelectedCourse] = useState(null); // Le cours ouvert
    const [currentLessonIndex, setCurrentLessonIndex] = useState(0); // Index de la leçon en cours de lecture
    const [message, setMessage] = useState({ text: '', type: '' });

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const response = await fetch('/api/learning/getcourses.php');
            const data = await response.json();
            if (data.success) {
                setCourses(data.courses);
            }
        } catch (err) {
            console.error("Erreur chargement cours :", err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenCourse = (course) => {
        setSelectedCourse(course);
        setCurrentLessonIndex(0); // On commence toujours par la première leçon (index 0)
        setMessage({ text: '', type: '' });
    };

    const handleValidateCourse = async (idCours) => {
        try {
            const response = await fetch('/api/learning/validatecourse.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_cours: idCours })
            });
            const data = await response.json();

            if (data.success) {
                if (data.nouveaux_badges && data.nouveaux_badges.length > 0) {
                    alert(`FÉLICITATIONS ! Vous avez débloqué le(s) badge(s) : ${data.nouveaux_badges.join(', ')}`);
                }
                setMessage({ text: data.message, type: 'success' });
                setSelectedCourse(null);
            } else {
                alert(data.error || 'Une erreur est survenue');
            }
        } catch (err) {
            console.error("Erreur validation :", err);
        }
    };

    // Regroupement par catégorie (Guitare, Piano, etc.)
    const categoriesGrouped = courses.reduce((acc, course) => {
        if (!acc[course.nom_categorie]) acc[course.nom_categorie] = [];
        acc[course.nom_categorie].push(course);
        return acc;
    }, {});

    if (loading) return <div className="learning-loading">Chargement des cours...</div>;

    return (
        <div className="learning-container">
            <div className="learning-header">
                <h2>🎵 Espace Apprentissage</h2>
                <p>Choisissez un module, lisez attentivement les chapitres et validez vos compétences pour progresser !</p>
            </div>

            {message.text && <div className={`notification-banner ${message.type}`}>{message.text}</div>}

            {Object.keys(categoriesGrouped).map((categoryName) => (
                <div key={categoryName} className="category-section">
                    <h3 className="category-title"> {categoryName}</h3>
                    <div className="courses-grid">
                        {categoriesGrouped[categoryName].map((course) => (
                            <div key={course.id_cours} className="course-card">
                                <div className="course-card-header">
                                    <span className={`badge-level ${course.niveau?.toLowerCase()}`}>{course.niveau}</span>
                                    <span className="course-xp">+{course.xp_gagne} XP</span>
                                </div>
                                <h4>{course.titre_cours}</h4>
                                <p className="course-short-desc">{course.description_cours}</p>
                                <span className="lessons-count">{course.lecons?.length || 0} chapitre(s)</span>
                                <button 
                                    className="btn-open-course"
                                    onClick={() => handleOpenCourse(course)}
                                >
                                    Commencer l'étude
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            ))}

            {/* VISUALISEUR DE COURS AVEC LEÇONS AVANCÉES (MODAL) */}
            {selectedCourse && (
                <div className="course-modal-overlay">
                    <div className="course-modal-content">
                        
                        <div className="modal-header">
                            <div>
                                <span className="modal-course-parent">{selectedCourse.titre_cours}</span>
                                <h3>
                                    {selectedCourse.lecons && selectedCourse.lecons[currentLessonIndex] 
                                        ? selectedCourse.lecons[currentLessonIndex].titre_lecon 
                                        : "Contenu indisponible"}
                                </h3>
                            </div>
                            <button className="btn-close-modal" onClick={() => setSelectedCourse(null)}>✕</button>
                        </div>

                        <div className="modal-body">
                            {/* Barre de progression interne au cours */}
                            {selectedCourse.lecons?.length > 0 && (
                                <div className="modal-progress-bar-container">
                                    <div 
                                        className="modal-progress-bar-fill" 
                                        style={{ width: `${((currentLessonIndex + 1) / selectedCourse.lecons.length) * 100}%` }}
                                    ></div>
                                    <span className="progress-text">
                                        Chapitre {currentLessonIndex + 1} / {selectedCourse.lecons.length}
                                    </span>
                                </div>
                            )}

                            {/* Texte de la leçon */}
                            <div className="lesson-text-content">
                                {selectedCourse.lecons && selectedCourse.lecons[currentLessonIndex] ? (
                                    selectedCourse.lecons[currentLessonIndex].contenu_lecon.split('\n').map((para, i) => (
                                        <p key={i}>{para}</p>
                                    ))
                                ) : (
                                    <p className="empty-message">Aucune leçon n'est encore rattachée à ce module d'apprentissage.</p>
                                )}
                            </div>
                        </div>

                        <div className="modal-footer flex-footer">
                            {/* Bouton de navigation Gauche */}
                            <button 
                                className="btn-nav" 
                                disabled={currentLessonIndex === 0}
                                onClick={() => setCurrentLessonIndex(prev => prev - 1)}
                            >
                                ⬅ Précédent
                            </button>

                            {/* Bouton central ou de droite selon l'avancement */}
                            {selectedCourse.lecons && currentLessonIndex < selectedCourse.lecons.length - 1 ? (
                                <button 
                                    className="btn-nav next-btn"
                                    onClick={() => setCurrentLessonIndex(prev => prev + 1)}
                                >
                                    Suivant ➡
                                </button>
                            ) : (
                                <button 
                                    className="btn-validate final-step-btn"
                                    disabled={!selectedCourse.lecons || selectedCourse.lecons.length === 0}
                                    onClick={() => handleValidateCourse(selectedCourse.id_cours)}
                                >
                                    ✓ Terminer le module (+{selectedCourse.xp_gagne} XP)
                                </button>
                            )}
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default LearningPage;