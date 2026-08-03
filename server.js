/**
 * MozikaHub — serveur temps reel (Socket.io)
 *
 * Role : diffuser des evenements entre les clients React connectes.
 * La persistance reste geree par l'API PHP existante.
 * Ce serveur ne remplace pas PHP : il notifie uniquement les autres onglets / utilisateurs.
 *
 * Port par defaut : 3001
 * Demarrage : npm install && npm start
 */

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const PORT = process.env.PORT || 3001;
const FRONT_ORIGIN = process.env.FRONT_ORIGIN || "http://localhost:5173";

const app = express();
app.use(cors({ origin: FRONT_ORIGIN, credentials: true }));
app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "mozikahub-realtime", clients: onlineUsers.size });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: FRONT_ORIGIN,
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ["websocket", "polling"],
});

/** Map userId -> Set(socketId) pour la presence multi-onglets */
const onlineUsers = new Map();

function addOnline(userId, socketId) {
  const key = String(userId);
  if (!onlineUsers.has(key)) onlineUsers.set(key, new Set());
  onlineUsers.get(key).add(socketId);
}

function removeOnline(userId, socketId) {
  const key = String(userId);
  const set = onlineUsers.get(key);
  if (!set) return;
  set.delete(socketId);
  if (set.size === 0) onlineUsers.delete(key);
}

function listOnlineIds() {
  return Array.from(onlineUsers.keys());
}

io.on("connection", (socket) => {
  let currentUserId = null;

  // Authentification legere : le client envoie son id apres verify.php
  socket.on("auth", (payload = {}) => {
    const userId = payload.userId;
    if (!userId) return;

    currentUserId = String(userId);
    addOnline(currentUserId, socket.id);
    socket.join("user:" + currentUserId);
    socket.join("global");

    io.emit("presence:update", {
      onlineUserIds: listOnlineIds(),
      userId: currentUserId,
      status: "online",
    });
  });

  // --- Messagerie privee ---
  socket.on("chat:message", (payload = {}) => {
    // payload: { id_destinataire, id_expediteur, contenu, date_envoi, email_expediteur? }
    if (!payload.id_destinataire || !payload.contenu) return;

    // Destinataire
    io.to("user:" + String(payload.id_destinataire)).emit("chat:message", payload);
    // Echo a l'expediteur (autres onglets)
    if (payload.id_expediteur) {
      io.to("user:" + String(payload.id_expediteur)).emit("chat:message", payload);
    }
  });

  socket.on("chat:typing", (payload = {}) => {
    if (!payload.id_destinataire) return;
    io.to("user:" + String(payload.id_destinataire)).emit("chat:typing", {
      id_expediteur: payload.id_expediteur,
      isTyping: !!payload.isTyping,
    });
  });

  // --- Forum ---
  socket.on("forum:topic_created", (payload = {}) => {
    io.to("global").emit("forum:topic_created", payload);
  });

  socket.on("forum:message", (payload = {}) => {
    // payload: { id_topic, message object }
    if (!payload.id_topic) return;
    io.to("global").emit("forum:message", payload);
  });

  // --- Administration ---
  socket.on("admin:user_updated", (payload = {}) => {
    io.to("global").emit("admin:user_updated", payload);
  });

  socket.on("admin:moderation", (payload = {}) => {
    io.to("global").emit("admin:moderation", payload);
  });

  // --- Academie ---
  socket.on("learning:xp_updated", (payload = {}) => {
    if (payload.userId) {
      io.to("user:" + String(payload.userId)).emit("learning:xp_updated", payload);
    }
    io.to("global").emit("learning:leaderboard", payload);
  });

  // --- Marketplace / panier (signalement leger) ---
  socket.on("cart:updated", (payload = {}) => {
    if (payload.userId) {
      io.to("user:" + String(payload.userId)).emit("cart:updated", payload);
    }
  });

  socket.on("marketplace:annonce_updated", (payload = {}) => {
    io.to("global").emit("marketplace:annonce_updated", payload);
  });

  socket.on("disconnect", () => {
    if (currentUserId) {
      removeOnline(currentUserId, socket.id);
      io.emit("presence:update", {
        onlineUserIds: listOnlineIds(),
        userId: currentUserId,
        status: onlineUsers.has(currentUserId) ? "online" : "offline",
      });
    }
  });
});

server.listen(PORT, () => {
  console.log("[MozikaHub Realtime] ecoute sur le port " + PORT);
  console.log("[MozikaHub Realtime] origine autorisee : " + FRONT_ORIGIN);
});
