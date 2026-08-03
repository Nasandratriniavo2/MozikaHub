import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import ProtectedRoute from "./ProtectedRoute";
import { CartProvider } from "../context/CartContext";
import { WebSocketProvider } from "../context/WebSocketContext";

function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <WebSocketProvider>
        <CartProvider>
          <Header />
          <main>
            <Outlet />
          </main>
        </CartProvider>
      </WebSocketProvider>
    </ProtectedRoute>
  );
}

export default ProtectedLayout;
