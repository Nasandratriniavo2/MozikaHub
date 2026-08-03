import { useState, useEffect } from "react";
import "../../styles/ForumPage.css";
import { useWebSocket } from "../../context/WebSocketContext";

const ForumPage = () => {
  const [topics, setTopics] = useState([]);
  const [activeTopic, setActiveTopic] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newMessageContent, setNewMessageContent] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loadingTopics, setLoadingTopics] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);
  const [reportMotif, setReportMotif] = useState("");
  const [reportLoading, setReportLoading] = useState(false);
  const { emit, on } = useWebSocket();

  useEffect(() => {
    fetchTopics();
  }, []);

  // Temps reel : nouveaux sujets et nouvelles reponses
  useEffect(() => {
    const offTopic = on("forum:topic_created", (payload) => {
      if (!payload || !payload.id_topic) return;
      setTopics((prev) => {
        if (prev.some((t) => Number(t.id_topic) === Number(payload.id_topic))) {
          return prev;
        }
        return [payload, ...prev];
      });
    });

    const offMsg = on("forum:message", (payload) => {
      if (!payload || !payload.id_topic) return;
      setTopics((prev) =>
        prev.map((t) =>
          Number(t.id_topic) === Number(payload.id_topic)
            ? { ...t, nb_reponses: (t.nb_reponses || 0) + 1 }
            : t
        )
      );
      setActiveTopic((current) => {
        if (current && Number(current.id_topic) === Number(payload.id_topic)) {
          setMessages((prev) => {
            const msg = payload.message;
            if (!msg) return prev;
            if (prev.some((m) => m.id_message && msg.id_message && m.id_message === msg.id_message)) {
              return prev;
            }
            return [...prev, msg];
          });
        }
        return current;
      });
    });

    return () => {
      offTopic();
      offMsg();
    };
  }, [on]);


  useEffect(() => {
    if (activeTopic) {
      fetchMessages(activeTopic.id_topic);
    }
  }, [activeTopic]);

  const fetchTopics = async () => {
    setLoadingTopics(true);
    try {
      const response = await fetch("/api/forum/gettopics.php", {
        credentials: "include",
      });
      const data = await response.json();
      if (data.success && Array.isArray(data.topics)) {
        setTopics(data.topics);
      }
    } catch (err) {
      console.error("Erreur chargement sujets :", err);
    } finally {
      setLoadingTopics(false);
    }
  };

  const fetchMessages = async (idTopic) => {
    setLoadingMessages(true);
    try {
      const response = await fetch(
        `/api/forum/getmessages.php?id_topic=${idTopic}`,
        { credentials: "include" }
      );
      const data = await response.json();
      if (data.success && Array.isArray(data.messages)) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error("Erreur chargement messages :", err);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleCreateTopic = async (e) => {
    e.preventDefault();
    setError("");
    if (!newTopicTitle.trim()) return;
    try {
      const response = await fetch("/api/forum/createtopic.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titre_topic: newTopicTitle.trim() }),
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        setNewTopicTitle("");
        setNotice("Sujet publie.");
        const newTopic = {
          id_topic: data.id_topic,
          titre_topic: newTopicTitle.trim(),
          date_creation: new Date().toISOString(),
          statut_topic: "actif",
          email: "",
          nb_reponses: 0,
        };
        setTopics((prev) => {
          if (data.id_topic && prev.some((t) => Number(t.id_topic) === Number(data.id_topic))) {
            return prev;
          }
          return data.id_topic ? [newTopic, ...prev] : prev;
        });
        emit("forum:topic_created", newTopic);
        fetchTopics();
      } else {
        setError(data.error || "Erreur lors de la creation");
      }
    } catch (err) {
      setError("Erreur serveur.");
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    setError("");
    if (!newMessageContent.trim() || !activeTopic) return;

    if (activeTopic.statut_topic === "verrouille") {
      setError("Ce sujet est verrouille.");
      return;
    }

    try {
      const response = await fetch("/api/forum/sendmessage.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_topic: activeTopic.id_topic,
          contenu: newMessageContent.trim(),
        }),
        credentials: "include",
      });
      const data = await response.json();
      if (data.success) {
        const contenu = newMessageContent.trim();
        setNewMessageContent("");
        setNotice("Reponse publiee.");
        const localMsg = {
          id_message: "tmp-" + Date.now(),
          contenu,
          date_envoi: new Date().toISOString(),
          email: "",
          id_topic: activeTopic.id_topic,
        };
        setMessages((prev) => [...prev, localMsg]);
        setTopics((prev) =>
          prev.map((t) =>
            t.id_topic === activeTopic.id_topic
              ? { ...t, nb_reponses: (t.nb_reponses || 0) + 1 }
              : t
          )
        );
        emit("forum:message", {
          id_topic: activeTopic.id_topic,
          message: localMsg,
        });
        fetchMessages(activeTopic.id_topic);
      } else {
        setError(data.error || "Impossible d'envoyer la reponse");
      }
    } catch (err) {
      setError("Erreur serveur.");
    }
  };

  const openReport = (msg, e) => {
    e.preventDefault();
    e.stopPropagation();
    setReportTarget(msg);
    setReportMotif("");
    setError("");
  };

  const closeReport = () => {
    setReportTarget(null);
    setReportMotif("");
  };

  const submitReport = async (e) => {
    e.preventDefault();
    if (!reportTarget || !reportMotif.trim()) return;
    setReportLoading(true);
    try {
      const response = await fetch("/api/forum/signalermessage.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_message,
          motif: reportMotif.trim(),
        }),
        credentials: "include",
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setNotice(data.message || "Signalement enregistre.");
        closeReport();
      } else {
        setError(data.error || "Impossible de signaler ce message.");
      }
    } catch (err) {
      setError("Erreur serveur.");
    } finally {
      setReportLoading(false);
    }
  };

  const isLocked = activeTopic?.statut_topic === "verrouille";
  const isPinned = (t) => t.statut_topic === "epingle";
  const isTopicLocked = (t) => t.statut_topic === "verrouille";

  const statutBadge = (statut) => {
    if (statut === "epingle") return <span className="topic-badge pinned">Epingle</span>;
    if (statut === "verrouille") return <span className="topic-badge locked">Verrouille</span>;
    return null;
  };

  return (
    <div className="forum-page">
      <header className="forum-top">
        <div className="forum-top-text">
          <h1>{activeTopic ? activeTopic.titre_topic : "Forum"}</h1>
          <p>
            {activeTopic
              ? isLocked
                ? "Sujet verrouille — lecture seule"
                : "Discussion communautaire"
              : "Echangez autour de la musique malagasy"}
          </p>
        </div>
        {activeTopic && (
          <button
            type="button"
            className="forum-ghost-btn"
            onClick={(e) => {
              e.preventDefault();
              setActiveTopic(null);
              setMessages([]);
              setError("");
            }}
          >
            Retour
          </button>
        )}
      </header>

      {notice && (
        <div className="forum-banner success">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")}>
            Fermer
          </button>
        </div>
      )}
      {error && !reportTarget && (
        <div className="forum-banner error">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")}>
            Fermer
          </button>
        </div>
      )}

      <div className="forum-grid">
        <aside className="forum-panel">
          {!activeTopic ? (
            <form className="forum-compose" onSubmit={handleCreateTopic}>
              <h2>Nouveau sujet</h2>
              <label htmlFor="topic-title">Titre</label>
              <input
                id="topic-title"
                type="text"
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
                placeholder="Ex. Technique de doigte pour valiha"
                maxLength={100}
              />
              <button type="submit" className="forum-primary-btn" disabled={!newTopicTitle.trim()}>
                Publier
              </button>
            </form>
          ) : isLocked ? (
            <div className="forum-locked-box">
              <h2>Sujet verrouille</h2>
              <p>
                Un moderateur a ferme ce fil. Vous pouvez toujours lire les
                messages existants.
              </p>
            </div>
          ) : (
            <form className="forum-compose" onSubmit={handleSendMessage}>
              <h2>Repondre</h2>
              <label htmlFor="message-content">Message</label>
              <textarea
                id="message-content"
                rows={6}
                value={newMessageContent}
                onChange={(e) => setNewMessageContent(e.target.value)}
                placeholder="Votre contribution..."
              />
              <button
                type="submit"
                className="forum-primary-btn"
                disabled={!newMessageContent.trim()}
              >
                Envoyer
              </button>
            </form>
          )}
        </aside>

        <main className="forum-content">
          {!activeTopic ? (
            loadingTopics ? (
              <div className="forum-loading">Chargement des sujets...</div>
            ) : !Array.isArray(topics) || topics.length === 0 ? (
              <div className="forum-empty">
                <p>Aucun sujet pour le moment</p>
                <span>Lancez la premiere discussion depuis le panneau de gauche.</span>
              </div>
            ) : (
              <ul className="topic-list">
                {topics.map((topic) => (
                  <li key={topic.id_topic}>
                    <button
                      type="button"
                      className={`topic-row ${isPinned(topic) ? "is-pinned" : ""} ${
                        isTopicLocked(topic) ? "is-locked" : ""
                      }`}
                      onClick={() => {
                        setActiveTopic(topic);
                        setError("");
                        setNotice("");
                      }}
                    >
                      <div className="topic-row-main">
                        <div className="topic-row-title">
                          {statutBadge(topic.statut_topic)}
                          <span>{topic.titre_topic}</span>
                        </div>
                        <div className="topic-row-meta">
                          <span>{topic.email}</span>
                          <span className="dot">·</span>
                          <span>
                            {new Date(topic.date_creation).toLocaleDateString("fr-FR")}
                          </span>
                          {topic.nom_categorie && (
                            <>
                              <span className="dot">·</span>
                              <span>{topic.nom_categorie}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="topic-row-stats">
                        <span className="replies-count">
                          {topic.nb_reponses ?? 0}
                        </span>
                        <span className="replies-label">reponses</span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <div className="thread-view">
              <div className="thread-op">
                <div className="thread-op-head">
                  <div className="avatar">{activeTopic.email.charAt(0).toUpperCase()}</div>
                  <div>
                    <div className="thread-op-name">{activeTopic.email}</div>
                    <div className="thread-op-meta">
                      Auteur ·{" "}
                      {new Date(activeTopic.date_creation).toLocaleDateString("fr-FR")}
                      {statutBadge(activeTopic.statut_topic)}
                    </div>
                  </div>
                </div>
                <p className="thread-op-body">{activeTopic.titre_topic}</p>
              </div>

              {loadingMessages ? (
                <div className="forum-loading">Chargement des messages...</div>
              ) : !Array.isArray(messages) || messages.length === 0 ? (
                <div className="forum-empty compact">
                  <p>Aucune reponse pour l'instant</p>
                  {!isLocked && <span>Soyez le premier a reagir.</span>}
                </div>
              ) : (
                <ul className="message-list">
                  {messages.map((msg) => (
                    <li key={msg.id_message} className="message-item">
                      <div className="message-item-head">
                        <div className="avatar small">
                          {msg.email.charAt(0).toUpperCase()}
                        </div>
                        <div className="message-item-meta">
                          <span className="message-author">{msg.email}</span>
                          <span className="message-date">
                            {new Date(msg.date_envoi).toLocaleString("fr-FR", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="report-link"
                          onClick={(e) => openReport(msg, e)}
                          title="Signaler ce message"
                        >
                          Signaler
                        </button>
                      </div>
                      <p className="message-body">{msg.contenu}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </main>
      </div>

      {reportTarget && (
        <div
          className="forum-modal-overlay"
          onClick={(e) => {
            e.preventDefault();
            closeReport();
          }}
        >
          <div
            className="forum-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="forum-modal-head">
              <h3>Signaler un message</h3>
              <button type="button" className="forum-ghost-btn" onClick={closeReport}>
                Fermer
              </button>
            </div>
            <p className="forum-modal-preview">
              « {reportTarget.contenu.substring(0, 120)}
              {reportTarget.contenu.length > 120 ? "…" : ""} »
            </p>
            {error && <div className="forum-banner error inline">{error}</div>}
            <form onSubmit={submitReport}>
              <label htmlFor="report-motif">Motif</label>
              <textarea
                id="report-motif"
                rows={3}
                value={reportMotif}
                onChange={(e) => setReportMotif(e.target.value)}
                placeholder="Expliquez brièvement le problème..."
                maxLength={255}
                required
              />
              <div className="forum-modal-actions">
                <button
                  type="button"
                  className="forum-ghost-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    closeReport();
                  }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="forum-primary-btn"
                  disabled={reportLoading || !reportMotif.trim()}
                >
                  {reportLoading ? "Envoi..." : "Envoyer le signalement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ForumPage;
