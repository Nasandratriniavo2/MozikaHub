import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { io } from "socket.io-client";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || "http://localhost:3001";

const WebSocketContext = createContext({
  socket: null,
  connected: false,
  onlineUserIds: [],
  userId: null,
  emit: () => {},
  on: () => () => {},
});

export function WebSocketProvider({ children }) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/verify.php", {
          credentials: "include",
        });
        if (!res.ok) return;
        const data = await res.json();
        const id =
          data.userId ??
          data.id_utilisateur ??
          data.user?.id_utilisateur ??
          data.id ??
          null;
        if (!cancelled && id != null) setUserId(id);
      } catch (_) {
        /* session absente */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let socket;
    try {
      socket = io(SOCKET_URL, {
        autoConnect: true,
        transports: ["websocket", "polling"],
        withCredentials: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
        // Evite le spam console si le serveur temps reel est arrete
        timeout: 4000,
      });
    } catch (_) {
      return;
    }

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      if (userId != null) {
        try {
          socket.emit("auth", { userId });
        } catch (_) {}
      }
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("connect_error", () => {
      // Silencieux : le site doit fonctionner sans serveur temps reel
      setConnected(false);
    });

    socket.on("presence:update", (payload) => {
      if (Array.isArray(payload?.onlineUserIds)) {
        setOnlineUserIds(payload.onlineUserIds.map(String));
      }
    });

    return () => {
      try {
        socket.removeAllListeners();
        socket.disconnect();
      } catch (_) {}
      socketRef.current = null;
    };
    // userId applique via effet suivant
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (userId != null && socketRef.current?.connected) {
      try {
        socketRef.current.emit("auth", { userId });
      } catch (_) {}
    }
  }, [userId]);

  const emit = useCallback((event, payload) => {
    try {
      const s = socketRef.current;
      if (s && s.connected) {
        s.emit(event, payload);
      }
    } catch (_) {
      /* ne jamais faire echouer une action metier */
    }
  }, []);

  const on = useCallback((event, handler) => {
    const s = socketRef.current;
    if (!s) return () => {};
    try {
      s.on(event, handler);
    } catch (_) {
      return () => {};
    }
    return () => {
      try {
        s.off(event, handler);
      } catch (_) {}
    };
  }, []);

  const value = useMemo(
    () => ({
      socket: socketRef.current,
      connected,
      onlineUserIds,
      userId,
      emit,
      on,
    }),
    [connected, onlineUserIds, userId, emit, on]
  );

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  return useContext(WebSocketContext);
}

export default WebSocketContext;
