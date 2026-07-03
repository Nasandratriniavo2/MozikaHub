import { useState, useEffect, useRef } from 'react';
import '../../styles/ChatPage.css';

const ChatPage = () => {
    const [contacts, setContacts] = useState([]);
    const [activeContact, setActiveContact] = useState(null); 
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    
    // États pour lancer une nouvelle discussion
    const [allUsers, setAllUsers] = useState([]);
    const [showModal, setShowModal] = useState(false);

    const messagesEndRef = useRef(null);

    useEffect(() => {
        fetchContacts();
    }, []);

    useEffect(() => {
        if (activeContact) {
            fetchConversation(activeContact.id_utilisateur);
        }
    }, [activeContact]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchContacts = async () => {
        try {
            const response = await fetch('/api/chat/getcontacts.php');
            const data = await response.json();
            if (data.success) setContacts(data.contacts);
        } catch (err) {
            console.error("Erreur contacts :", err);
        }
    };

    // Charge la liste complète des membres de la plateforme
    const handleOpenNewChat = async () => {
        setShowModal(true);
        try {
            const response = await fetch('/api/chat/getallusers.php');
            const data = await response.json();
            if (data.success) setAllUsers(data.users);
        } catch (err) {
            console.error("Erreur chargement utilisateurs :", err);
        }
    };

    const startDiscussionWith = (user) => {
        setActiveContact(user); // Ouvre la fenêtre de chat avec lui
        setShowModal(false);    // Ferme la modale
        
        // Si le contact n'est pas encore dans la barre de gauche, on l'ajoute visuellement
        if (!contacts.some(c => c.id_utilisateur === user.id_utilisateur)) {
            setContacts([user, ...contacts]);
        }
    };

    const fetchConversation = async (idInterlocuteur) => {
        try {
            const response = await fetch(`/api/chat/getconversation.php?id_interlocuteur=${idInterlocuteur}`);
            const data = await response.json();
            if (data.success) setMessages(data.messages);
        } catch (err) {
            console.error("Erreur messages :", err);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeContact) return;

        try {
            const response = await fetch('/api/chat/sendprivate.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_destinataire: activeContact.id_utilisateur,
                    contenu: newMessage
                })
            });
            const data = await response.json();

            if (data.success) {
                setNewMessage('');
                fetchConversation(activeContact.id_utilisateur);
                fetchContacts(); // Met à jour l'ordre de la sidebar gauche
            }
        } catch (err) {
            console.error("Erreur envoi message privé :", err);
        }
    };

    return (
        <div className="chat-container">
            <div className="chat-header-section">
                <h1>Messagerie Privée</h1>
                <p className="subtitle">Discutez en toute sécurité avec les membres de MozikaHub</p>
            </div>

            <div className="chat-layout">
                
                {/* --- PANNEAU GAUCHE : CONTACTS --- */}
                <div className="chat-sidebar">
                    <div className="sidebar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>Discussions</span>
                        {/* ➕ Bouton pour initier un échange */}
                        <button onClick={handleOpenNewChat} className="add-button" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                            ➕ Nouveau
                        </button>
                    </div>
                    <div className="contacts-list">
                        {contacts.length === 0 ? (
                            <p style={{ padding: '20px', color: '#8b949e', fontSize: '0.9rem' }}>
                                Aucune conversation en cours.
                            </p>
                        ) : (
                            contacts.map(user => (
                                <button
                                    key={user.id_utilisateur}
                                    className={`contact-item ${activeContact?.id_utilisateur === user.id_utilisateur ? 'active' : ''}`}
                                    onClick={() => setActiveContact(user)}
                                >
                                    <div style={{ fontWeight: '500' }}>{user.email}</div>
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* --- PANNEAU DROITE : CONTENU DU CHAT --- */}
                <div className="chat-main">
                    {activeContact ? (
                        <>
                            <div className="chat-main-header">
                                Discussion avec <span>{activeContact.email}</span>
                            </div>

                            <div className="chat-messages-area">
                                {messages.length === 0 ? (
                                    <p style={{ textAlign: 'center', color: '#8b949e', marginTop: '20px' }}>
                                        Envoyez un message pour démarrer la discussion.
                                    </p>
                                ) : (
                                    messages.map(msg => {
                                        const isMyMessage = msg.id_expediteur !== activeContact.id_utilisateur;
                                        return (
                                            <div key={msg.id_message_privee} className={`message-row ${isMyMessage ? 'sent' : 'received'}`}>
                                                <div className="bubble">
                                                    <div>{msg.contenu}</div>
                                                    <span className="message-time">
                                                        {new Date(msg.date_envoi).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="chat-footer">
                                <form onSubmit={handleSendMessage} className="chat-form">
                                    <input
                                        type="text"
                                        className="chat-input"
                                        placeholder="Écrivez votre message privé..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                    />
                                    <button type="submit" className="add-button">Envoyer</button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', color: '#8b949e' }}>
                            <p>Sélectionnez une discussion ou cliquez sur "Nouveau" pour commencer.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* --- MODALE : SÉLECTIONNER UN MEMBRE --- */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Nouvelle discussion</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            {allUsers.length === 0 ? (
                                <p className="loading">Chargement des membres...</p>
                            ) : (
                                allUsers.map(user => (
                                    <button 
                                        key={user.id_utilisateur} 
                                        className="user-select-item"
                                        onClick={() => startDiscussionWith(user)}
                                    >
                                        {user.email}
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatPage;