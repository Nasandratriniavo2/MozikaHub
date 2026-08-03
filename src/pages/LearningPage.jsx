import React, { useState, useEffect } from 'react';
import '../styles/LearningPage.css';
import { useWebSocket } from '../context/WebSocketContext';

const LearningPage = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [message, setMessage] = useState({ text: '', type: '' });
  const { emit, userId } = useWebSocket();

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
    setCurrentLessonIndex(0);
    setMessage({ text: '', type: '' });
  };

  const handleValidateCourse = async (idCours) => {
    try {
      const response = await fetch('/api/learning/validatecourse.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_cours: idCours }),
        credentials: 'include'
      });
      const data = await response.json();
      if (data.success) {
        if (data.nouveaux_badges && data.nouveaux_badges.length > 0) {
          setMessage({
            text: 'Felicitations ! Vous avez debloque : ' + data.nouveaux_badges.join(', '),
            type: 'success'
          });
        } else {
          setMessage({
            text: data.message || 'Cours valide avec succes',
            type: 'success'
          });
        }
        setSelectedCourse(null);
        try {
          emit('learning:xp_updated', {
            userId,
            message: data.message,
            nouveaux_badges: data.nouveaux_badges || [],
          });
        } catch (_) {}
      } else {
        setMessage({ text: data.error || 'Une erreur est survenue', type: 'error' });
      }
    } catch (err) {
      console.error("Erreur validation :", err);
      setMessage({ text: 'Erreur serveur', type: 'error' });
    }
  };

  const categoriesGrouped = courses.reduce((acc, course) => {
    if (!acc[course.nom_categorie]) acc[course.nom_categorie] = [];
    acc[course.nom_categorie].push(course);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="learning-loading">
        <div className="loading-spinner"></div>
        <span>Chargement des cours...</span>
      </div>
    );
  }

  return (
    <div className="learning-container">
      {/* Header de la page */}
      <header className="learning-header">
        <div className="header-content">
          <h1>Espace Apprentissage</h1>
          <p className="header-subtitle">
            Choisissez un module, lisez les chapitres et validez vos compétences pour progresser.
          </p>
        </div>
      </header>

      {/* Message de notification */}
      {message.text && (
        <div className={`notification-banner ${message.type}`}>
          <span>{message.text}</span>
          <button className="notification-close" onClick={() => setMessage({ text: '', type: '' })}>
            Fermer
          </button>
        </div>
      )}

      {/* Liste des cours par catégorie */}
      {Object.keys(categoriesGrouped).map((categoryName) => (
        <section key={categoryName} className="category-section">
          <div className="category-header">
            <h2>{categoryName}</h2>
            <span className="category-count">
              {categoriesGrouped[categoryName].length} cours
            </span>
          </div>
          <div className="courses-grid">
            {categoriesGrouped[categoryName].map((course) => (
              <div key={course.id_cours} className="course-card">
                <div className="course-header">
                  <span className={`level-badge ${course.niveau?.toLowerCase()}`}>
                    {course.niveau}
                  </span>
                  <span className="course-xp">+{course.xp_gagne} XP</span>
                </div>
                <div className="course-body">
                  <h3>{course.titre_cours}</h3>
                  <p className="course-description">{course.description_cours}</p>
                  <div className="course-meta">
                    <span className="lessons-count">
                      {course.lecons?.length || 0} chapitre{course.lecons?.length > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
                <button 
                  className="btn-open-course"
                  onClick={() => handleOpenCourse(course)}
                >
                  Commencer l'étude
                </button>
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Modal de visualisation du cours */}
      {selectedCourse && (
        <div className="course-modal-overlay" onClick={() => setSelectedCourse(null)}>
          <div className="course-modal-content" onClick={(e) => e.stopPropagation()}>
            {/* Header du modal */}
            <div className="modal-header">
              <div className="modal-header-content">
                <span className="modal-course-parent">{selectedCourse.titre_cours}</span>
                <h3>
                  {selectedCourse.lecons && selectedCourse.lecons[currentLessonIndex] 
                    ? selectedCourse.lecons[currentLessonIndex].titre_lecon 
                    : "Contenu indisponible"}
                </h3>
              </div>
              <button className="btn-close-modal" onClick={() => setSelectedCourse(null)}>
                Fermer
              </button>
            </div>

            {/* Barre de progression */}
            {selectedCourse.lecons?.length > 0 && (
              <div className="modal-progress-section">
                <div className="progress-bar-container">
                  <div 
                    className="progress-bar-fill" 
                    style={{ width: `${((currentLessonIndex + 1) / selectedCourse.lecons.length) * 100}%` }}
                  ></div>
                </div>
                <span className="progress-text">
                  Chapitre {currentLessonIndex + 1} sur {selectedCourse.lecons.length}
                </span>
              </div>
            )}

            {/* Contenu de la leçon */}
            <div className="modal-body">
              <div className="lesson-text-content">
                {selectedCourse.lecons && selectedCourse.lecons[currentLessonIndex] ? (
                  selectedCourse.lecons[currentLessonIndex].contenu_lecon.split('\n').map((para, i) => (
                    <p key={i}>{para}</p>
                  ))
                ) : (
                  <p className="empty-message">
                    Aucune leçon n'est encore rattachée à ce module.
                  </p>
                )}
              </div>
            </div>

            {/* Footer avec navigation */}
            <div className="modal-footer">
              <button 
                className="btn-nav" 
                disabled={currentLessonIndex === 0}
                onClick={() => setCurrentLessonIndex(prev => prev - 1)}
              >
                Précédent
              </button>
              
              {selectedCourse.lecons && currentLessonIndex < selectedCourse.lecons.length - 1 ? (
                <button 
                  className="btn-nav btn-next"
                  onClick={() => setCurrentLessonIndex(prev => prev + 1)}
                >
                  Suivant
                </button>
              ) : (
                <button 
                  className="btn-validate"
                  disabled={!selectedCourse.lecons || selectedCourse.lecons.length === 0}
                  onClick={() => handleValidateCourse(selectedCourse.id_cours)}
                >
                  Terminer le module (+{selectedCourse.xp_gagne} XP)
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