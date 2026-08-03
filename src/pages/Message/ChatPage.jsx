import { useState, useEffect, useRef } from "react";
import "../../styles/ChatPage.css";
import { useWebSocket } from "../../context/WebSocketContext";

const ChatPage = () => {
  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [typingFrom, setTypingFrom] = useState(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const activeContactRef = useRef(null);
  const { emit, on, onlineUserIds, userId, connected } = useWebSocket();

  useEffect(() => {
    activeContactRef.current = activeContact;
  }, [activeContact]);

  useEffect(() => {
    fetchContacts();
  }, []);

  useEffect(() => {
    if (activeContact) {
      fetchConversation(activeContact.id_utilisateur);
      setTypingFrom(null);
    }
  }, [activeContact]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const offMsg = on("chat:message", (payload) => {
      if (!payload || !payload.contenu) return;
      const active = activeContactRef.current;
      const otherId = active ? String(active.id_utilisateur) : null;
      const from = String(payload.id_expediteur ?? "");
      const to = String(payload.id_destinataire ?? "");
      const me = userId != null ? String(userId) : null;

      const involvesActive =
        active &&
        ((from === otherId && to === me) || (to === otherId && from === me));

      if (involvesActive) {
        setMessages((prev) => {
          const exists = prev.some(
            (m) =>
              m._local &&
              m.contenu === payload.contenu &&
              Math.abs(
                new Date(m.date_envoi).getTime() -
                  new Date(payload.date_envoi || Date.now()).getTime()
              ) < 5000
          );
          if (exists) {
            return prev.map((m) =>
              m._local && m.contenu === payload.contenu
                ? { ...payload, _local: false }
                : m
            );
          }
          return [...prev, payload];
        });
      }

      const peerId = me && from === me ? Number(to) : Number(from);
      if (peerId) {
        setContacts((prev) => {
          const found = prev.find((c) => Number(c.id_utilisateur) === peerId);
          if (found) {
            return [
              found,
              ...prev.filter((c) => Number(c.id_utilisateur) !== peerId),
            ];
          }
          return prev;
        });
      }
    });

    const offTyping = on("chat:typing", (payload) => {
      const active = activeContactRef.current;
      if (
        active &&
        String(payload.id_expediteur) === String(active.id_utilisateur)
      ) {
        setTypingFrom(payload.isTyping ? payload.id_expediteur : null);
      }
    });

    return () => {
      offMsg();
      offTyping();
    };
  }, [on, userId]);

  const fetchContacts = async () => {
    try {
      const response = await fetch("/api/chat/getcontacts.php", {
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) setContacts(data.contacts);
    } catch (err) {
      console.error("Erreur contacts :", err);
    }
  };

  const handleOpenNewChat = async () => {
    setShowModal(true);
    try {
      const response = await fetch("/api/chat/getallusers.php", {
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) setAllUsers(data.users);
    } catch (err) {
      console.error("Erreur chargement utilisateurs :", err);
    }
  };

  const startDiscussionWith = (user) => {
    setActiveContact(user);
    setShowModal(false);
    if (!contacts.some((c) => c.id_utilisateur === user.id_utilisateur)) {
      setContacts((prev) => [user, ...prev]);
    }
  };

  const fetchConversation = async (idInterlocuteur) => {
    try {
      const response = await fetch(
        `/api/chat/getconversation.php?id_interlocuteur=${idInterlocuteur}`,
        { credentials: "include" }
      );
      const data = await response.json();
      if (data.success) setMessages(data.messages);
    } catch (err) {
      console.error("Erreur messages :", err);
    }
  };

  const notifyTyping = (isTyping) => {
    if (!activeContact || userId == null) return;
    emit("chat:typing", {
      id_destinataire: activeContact.id_utilisateur,
      id_expediteur: userId,
      isTyping,
    });
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    notifyTyping(true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => notifyTyping(false), 1200);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeContact) return;
    const contenuEnvoye = newMessage.trim();
    try {
      const response = await fetch("/api/chat/sendprivate.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_destinataire: activeContact.id_utilisateur,
          contenu: contenuEnvoye,
        }),
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        setNewMessage("");
        notifyTyping(false);
        const payload = {
          id_message_privee: "tmp-" + Date.now(),
          id_expediteur: userId,
          id_destinataire: activeContact.id_utilisateur,
          contenu: contenuEnvoye,
          date_envoi: new Date().toISOString(),
          est_lu: 0,
          _local: true,
        };
        setMessages((prev) => [...prev, payload]);
        emit("chat:message", payload);
      } else {
        console.error(data.error || "Envoi impossible");
      }
    } catch (err) {
      console.error("Erreur envoi message prive :", err);
    }
  };

  const isOnline = (id) => onlineUserIds.includes(String(id));

  const isMine = (msg) =>
    userId != null && String(msg.id_expediteur) === String(userId);

  return (
    <div className="chat-container">
      <header className="chat-header">
        <div className="header-content">
          <h1>Messagerie</h1>
          <p className="header-subtitle">
            Discutez avec les membres de MozikaHub
            {/*connected ? " · temps reel actif" : " · connexion temps reel..."*/}
          </p>
        </div>
        <button
          type="button"
          className="new-chat-btn"
          onClick={handleOpenNewChat}
        >
          <span className="btn-icon">+</span>
          <span>Nouvelle discussion</span>
        </button>
      </header>

      <div className="chat-layout">
        <aside className="chat-sidebar">
          <div className="sidebar-header">
            <span className="sidebar-label">Discussions</span>
            <span className="sidebar-count">{contacts.length}</span>
          </div>
          <div className="contacts-list">
            {contacts.length === 0 ? (
              <div className="empty-contacts">
                <p>Aucune conversation</p>
                <span>Demarrez une nouvelle discussion</span>
              </div>
            ) : (
              contacts.map((user) => (
                <button
                  key={user.id_utilisateur}
                  type="button"
                  className={
                    "contact-item" +
                    (activeContact?.id_utilisateur === user.id_utilisateur
                      ? " active"
                      : "")
                  }
                  onClick={() => setActiveContact(user)}
                >
                  <div
                    className="contact-avatar"
                    style={{ position: "relative" }}
                  >
                    {user.email.charAt(0).toUpperCase()}
                    {isOnline(user.id_utilisateur) && (
                      <span
                        title="En ligne"
                        style={{
                          position: "absolute",
                          bottom: 0,
                          right: 0,
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: "#4ade80",
                          border: "1px solid var(--mzk-raised)",
                        }}
                      />
                    )}
                  </div>
                  <div className="contact-info">
                    <span className="contact-email">{user.email}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </aside>

        <main className="chat-main">
          {activeContact ? (
            <>
              <div className="chat-main-header">
                <div className="contact-avatar small">
                  {activeContact.email.charAt(0).toUpperCase()}
                </div>
                <div>
                  <span className="chat-with">{activeContact.email}</span>
                  <div
                    style={{
                      fontSize: "0.7rem",
                      color: "var(--mzk-grey-dim)",
                      marginTop: 2,
                    }}
                  >
                    {isOnline(activeContact.id_utilisateur)
                      ? "En ligne"
                      : "Hors ligne"}
                    {typingFrom ? " · en train d'ecrire..." : ""}
                  </div>
                </div>
              </div>

              <div className="chat-messages-area">
                {messages.length === 0 ? (
                  <div className="empty-messages">
                    <p>Aucun message pour le moment</p>
                  </div>
                ) : (
                  messages.map((msg, idx) => (
                    <div
                      key={msg.id_message_privee || idx}
                      className={
                        "message-row " + (isMine(msg) ? "sent" : "received")
                      }
                    >
                      <div className="bubble">
                        <div className="bubble-content">{msg.contenu}</div>
                        <span className="message-time">
                          {msg.date_envoi
                            ? new Date(msg.date_envoi).toLocaleTimeString(
                                "fr-FR",
                                { hour: "2-digit", minute: "2-digit" }
                              )
                            : ""}
                        </span>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="chat-footer">
                <form className="chat-form" onSubmit={handleSendMessage}>
                  <input
                    type="text"
                    className="chat-input"
                    value={newMessage}
                    onChange={handleInputChange}
                    placeholder="Ecrire un message..."
                    autoComplete="off"
                  />
                  <button
                    type="submit"
                    className="send-btn"
                    disabled={!newMessage.trim()}
                  >
                    Envoyer
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="chat-empty-state">
              <p>Selectionnez une conversation</p>
              <span>Choisissez un contact ou demarrez une nouvelle discussion</span>
            </div>
          )}
        </main>
      </div>

      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3>Nouvelle discussion</h3>
              <button
                type="button"
                className="close-btn"
                onClick={() => setShowModal(false)}
              >
                Fermer
              </button>
            </div>
            <div className="modal-body">
              <ul className="users-list">
                {allUsers.map((u) => (
                  <li key={u.id_utilisateur}>
                    <button
                      type="button"
                      className="user-select-item"
                      onClick={() => startDiscussionWith(u)}
                    >
                      <span className="user-email">{u.email}</span>
                      {isOnline(u.id_utilisateur) ? " · en ligne" : ""}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatPage;
