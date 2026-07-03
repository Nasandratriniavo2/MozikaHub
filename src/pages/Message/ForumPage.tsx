import { useState, useEffect } from 'react';
import '../../styles/ForumPage.css';

const ForumPage = () => {
    const [topics, setTopics] = useState([]);
    const [activeTopic, setActiveTopic] = useState(null); // NULL = Vue liste des sujets
    const [messages, setMessages] = useState([]);
    
    // Formulaires
    const [newTopicTitle, setNewTopicTitle] = useState('');
    const [newMessageContent, setNewMessageContent] = useState('');
    const [error, setError] = useState('');

    // Charge les sujets du forum au démarrage
    useEffect(() => {
        fetchTopics();
    }, []);

    // Re-charge les messages si on clique sur un sujet actif
    useEffect(() => {
        if (activeTopic) {
            fetchMessages(activeTopic.id_topic);
        }
    }, [activeTopic]);

    const fetchTopics = async () => {
        try {
            const response = await fetch('/api/forum/gettopics.php');
            const data = await response.json();
            if (data.success) setTopics(data.topics);
        } catch (err) {
            console.error("Erreur chargement sujets :", err);
        }
    };

    const fetchMessages = async (idTopic) => {
        try {
            const response = await fetch(`/api/forum/getmessages.php?id_topic=${idTopic}`);
            const data = await response.json();
            if (data.success) setMessages(data.messages);
        } catch (err) {
            console.error("Erreur chargement messages :", err);
        }
    };

    const handleCreateTopic = async (e) => {
        e.preventDefault();
        setError('');
        if (!newTopicTitle.trim()) return;

        try {
            const response = await fetch('/api/forum/createtopic.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ titre_topic: newTopicTitle })
            });
            const data = await response.json();

            if (data.success) {
                setNewTopicTitle('');
                fetchTopics(); // Actualise le catalogue de sujets
            } else {
                setError(data.error || "Erreur lors de la création");
            }
        } catch (err) {
            setError("Erreur serveur.");
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessageContent.trim() || !activeTopic) return;

        try {
            const response = await fetch('/api/forum/sendmessage.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_topic: activeTopic.id_topic,
                    contenu: newMessageContent
                })
            });
            const data = await response.json();

            if (data.success) {
                setNewMessageContent('');
                fetchMessages(activeTopic.id_topic); // Actualise le fil de discussion
            }
        } catch (err) {
            console.error("Erreur envoi message :", err);
        }
    };

    return (
        <div className="forum-container">
            <div className="forum-header">
                <h1>{activeTopic ? `Forum / ${activeTopic.titre_topic}` : "Forum Communautaire"}</h1>
                {activeTopic && (
                    <button className="back-link" onClick={() => { setActiveTopic(null); setMessages([]); }}>
                        ← Retour aux sujets
                    </button>
                )}
            </div>
            <p className="subtitle">Partagez vos passions et posez vos questions sur la musique</p>
            
            <hr className="separator" />

            <div className="forum-content">
                
                {/* --- COMPOSANT DE GAUCHE (FORMULAIRES) --- */}
                <div className="forum-sidebar">
                    {!activeTopic ? (
                        <form onSubmit={handleCreateTopic}>
                            <h3>Créer un sujet</h3>
                            {error && <p style={{ color: '#ff6b6b', fontSize: '0.9rem' }}>{error}</p>}
                            <input 
                                type="text"
                                className="forum-input"
                                placeholder="Titre de votre discussion..."
                                value={newTopicTitle}
                                onChange={(e) => setNewTopicTitle(e.target.value)}
                            />
                            <button type="submit" className="add-button" style={{ width: '100%', justifyContent: 'center' }}>
                                Publier le sujet
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleSendMessage}>
                            <h3>Votre réponse</h3>
                            <textarea 
                                className="forum-input"
                                rows="5"
                                style={{ resize: 'none' }}
                                placeholder="Écrivez votre message ici..."
                                value={newMessageContent}
                                onChange={(e) => setNewMessageContent(e.target.value)}
                            />
                            <button type="submit" className="add-button" style={{ width: '100%', justifyContent: 'center' }}>
                                Envoyer la réponse
                            </button>
                        </form>
                    )}
                </div>

                {/* --- COMPOSANT DE DROITE (AFFICHAGE DES DONNÉES) --- */}
                <div className="topics-main">
                    {!activeTopic ? (
                        // VUE LISTE : On affiche tous les sujets du forum
                        topics.length === 0 ? (
                            <p className="loading">Aucun sujet de discussion ouvert pour le moment.</p>
                        ) : (
                            topics.map(topic => (
                                <div key={topic.id_topic} className="topic-card" onClick={() => setActiveTopic(topic)}>
                                    <h2>{topic.titre_topic}</h2>
                                    <div className="topic-meta">
                                        Lancé par <strong>{topic.email}</strong> le {new Date(topic.date_creation).toLocaleDateString('fr-FR')}
                                    </div>
                                </div>
                            ))
                        )
                    ) : (
                        // VUE DISCUSSION : On affiche les réponses du sujet sélectionné
                        <div className="message-list">
                            <div className="message-card" style={{ borderLeft: '4px solid #1f6feb' }}>
                                <div className="message-author">Sujet d'origine par {activeTopic.email}</div>
                                <div className="message-text" style={{ fontWeight: '600', color: '#ffffff' }}>
                                    {activeTopic.titre_topic}
                                </div>
                            </div>
                            
                            {messages.length === 0 ? (
                                <p className="loading">Soyez le premier à répondre à ce sujet !</p>
                            ) : (
                                messages.map(msg => (
                                    <div key={msg.id_message} className="message-card">
                                        <div className="message-author">
                                            {msg.email} <span style={{ color: '#8b949e', fontWeight: 'normal', marginLeft: '10px' }}>
                                                le {new Date(msg.date_envoi).toLocaleString('fr-FR')}
                                            </span>
                                        </div>
                                        <div className="message-text">{msg.contenu}</div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default ForumPage;