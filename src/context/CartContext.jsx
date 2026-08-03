import { createContext, useCallback, useContext, useEffect, useState } from "react";

const CartContext = createContext({
  cartCount: 0,
  refreshCartCount: async () => {},
  setCartCount: () => {},
});

export function CartProvider({ children }) {
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = useCallback(async () => {
    try {
      const response = await fetch("/api/user/cart/getcart.php", {
        method: "GET",
        credentials: "include",
      });
      if (!response.ok) {
        setCartCount(0);
        return;
      }
      const data = await response.json();
      const liste = Array.isArray(data.panier) ? data.panier : [];
      setCartCount(liste.length);
    } catch (err) {
      // Silencieux : le compteur n'est pas critique
    }
  }, []);

  useEffect(() => {
    refreshCartCount();
  }, [refreshCartCount]);

  return (
    <CartContext.Provider value={{ cartCount, refreshCartCount, setCartCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

export default CartContext;
