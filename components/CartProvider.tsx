"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { API_URL } from "@/lib/api";
import { tokenAccessClient } from "@/lib/token-access-client";

export type CartItem = {
  _id: string;
  userEmail: string;
  productId: string;
  name: string;
  image: string;
  storeName: string;
  unit: string;
  price: number;
  quantity: number;
  managerEmail?: string;
};

type AddToCartInput = {
  _id: string;
  name: string;
  image: string;
  storeName: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  managerEmail?: string;
};

type CartContextType = {
  cartItems: CartItem[];
  cartCount: number;
  loading: boolean;
  addToCart: (product: AddToCartInput, quantity?: number) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => void;
};

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const router = useRouter();
  const userEmail = session?.user?.email;
  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "Customer";

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Load cart from MongoDB when user logs in
  useEffect(() => {
    if (!userEmail) {
      return;
    }

    tokenAccessClient()
      .then((jwtToken) =>
        fetch(`${API_URL}/cart?email=${encodeURIComponent(userEmail)}`, {
          headers: {
            authorization: `Bearer ${jwtToken}`,
          },
        })
      )
      .then((res) => res.json())
      .then((data) => setCartItems(Array.isArray(data) ? data : []))
      .catch(() => setCartItems([]))
      .finally(() => setLoading(false));
  }, [userEmail, refreshKey]);

  const visibleItems = userEmail ? cartItems : [];
  const cartCount = visibleItems.reduce((sum, item) => sum + item.quantity, 0);

  const refreshCart = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const addToCart = async (product: AddToCartInput, quantity = 1) => {
    if (!userEmail) {
      toast.error("Please login first to add items to your basket.");
      router.push(
        `/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`
      );
      return;
    }

    if (userRole !== "Customer" && userRole !== "Normal User") {
      toast.error("Only customers can add items to the cart.");
      return;
    }

    // Instant optimistic UI update + toast (0ms delay)
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === product._id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product._id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        {
          _id: `temp-${product._id}`,
          userEmail,
          productId: product._id,
          name: product.name,
          image: product.image,
          storeName: product.storeName,
          unit: product.unit,
          price: product.discountPrice ?? product.price,
          quantity,
          managerEmail: product.managerEmail || "",
        },
        ...prev,
      ];
    });
    toast.success(`${product.name} added to your basket!`);

    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(`${API_URL}/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({
          userEmail,
          productId: product._id,
          name: product.name,
          image: product.image,
          storeName: product.storeName,
          unit: product.unit,
          price: product.discountPrice ?? product.price,
          quantity,
          managerEmail: product.managerEmail || "",
        }),
      });

      if (!res.ok) throw new Error("Failed to add to cart");
      refreshCart();
    } catch {
      toast.error("Could not add item to basket.");
      refreshCart();
    }
  };

  const updateQuantity = async (id: string, quantity: number) => {
    if (quantity < 1) return;

    // Instant UI update
    setCartItems((prev) =>
      prev.map((item) => (item._id === id ? { ...item, quantity } : item))
    );

    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(`${API_URL}/cart/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${jwtToken}`,
        },
        body: JSON.stringify({ quantity }),
      });
      if (!res.ok) throw new Error("Update failed");
    } catch {
      toast.error("Failed to update quantity.");
      refreshCart();
    }
  };

  const removeItem = async (id: string) => {
    // Instant UI remove
    setCartItems((prev) => prev.filter((item) => item._id !== id));
    toast.success("Item removed from basket.");

    try {
      const jwtToken = await tokenAccessClient();
      const res = await fetch(`${API_URL}/cart/${id}`, {
        method: "DELETE",
        headers: {
          authorization: `Bearer ${jwtToken}`,
        },
      });
      if (!res.ok) throw new Error("Delete failed");
    } catch {
      toast.error("Failed to remove item.");
      refreshCart();
    }
  };

  const clearCart = async () => {
    if (!userEmail) return;
    try {
      const jwtToken = await tokenAccessClient();
      await fetch(
        `${API_URL}/cart/clear/${encodeURIComponent(userEmail)}`,
        {
          method: "DELETE",
          headers: {
            authorization: `Bearer ${jwtToken}`,
          },
        }
      );
      setCartItems([]);
    } catch {
      toast.error("Failed to clear basket.");
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems: visibleItems,
        cartCount,
        loading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
