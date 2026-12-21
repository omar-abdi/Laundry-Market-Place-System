import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartService = {
  serviceId: string;
  laundryId: string;
  laundryName: string;
  serviceName: string;
  description?: string;
  imageUrl?: string;
  price: number;
  priceType: "per_item" | "per_kg" | "fixed";
  quantity: number;
};

type OrderStore = {
  items: CartService[];
  addToCart: (service: Omit<CartService, "quantity">) => void;
  updateQuantity: (serviceId: string, quantity: number) => void;
  removeFromCart: (serviceId: string) => void;
  clearCart: () => void;
};

export const useOrderStore = create<OrderStore>()(persist((set) => ({
  items: [],
  addToCart: (service) => set((state) => {
    const existing = state.items.find((item) => item.serviceId === service.serviceId);
    if (existing) {
      return {
        items: state.items.map((item) => item.serviceId === service.serviceId
          ? { ...item, quantity: item.priceType === "fixed" ? 1 : item.quantity + 1 }
          : item),
      };
    }
    return { items: [...state.items, { ...service, quantity: 1 }] };
  }),
  updateQuantity: (serviceId, quantity) => set((state) => ({
    items: state.items.map((item) => item.serviceId === serviceId
      ? { ...item, quantity: item.priceType === "fixed" ? 1 : Math.max(0.1, quantity) }
      : item),
  })),
  removeFromCart: (serviceId) => set((state) => ({
    items: state.items.filter((item) => item.serviceId !== serviceId),
  })),
  clearCart: () => set({ items: [] }),
}), {
  name: "laundry-market-cart",
  // Navbar-ka ayaa soo celiya xogta marka browser-ku dhammeeyo hydration-ka.
  skipHydration: true,
  partialize: (state) => ({ items: state.items }),
}));
