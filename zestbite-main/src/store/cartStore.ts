import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  restaurantId: string;
  restaurantName: string;
  isVeg?: boolean;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  restaurantId: string | null;
  restaurantName: string | null;
  addItem: (item: Omit<CartItem, 'quantity'>) => boolean;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  setCartOpen: (open: boolean) => void;
  getTotalItems: () => number;
  getSubtotal: () => number;
  getTax: () => number;
  getDeliveryFee: () => number;
  getPlatformFee: () => number;
  getTotalPrice: () => number;
}

const TAX_RATE = 0.05; // 5% GST
const PLATFORM_FEE = 5;
const FREE_DELIVERY_THRESHOLD = 299;
const DELIVERY_FEE = 30;

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      restaurantId: null,
      restaurantName: null,
      
      addItem: (item) => {
        const state = get();
        
        // Check if adding from a different restaurant
        if (state.restaurantId && state.restaurantId !== item.restaurantId && state.items.length > 0) {
          return false; // Indicate that user needs to clear cart first
        }
        
        set((state) => {
          const existingItem = state.items.find((i) => i.id === item.id);
          if (existingItem) {
            return {
              items: state.items.map((i) =>
                i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
              ),
            };
          }
          return { 
            items: [...state.items, { ...item, quantity: 1 }],
            restaurantId: item.restaurantId,
            restaurantName: item.restaurantName,
          };
        });
        return true;
      },
      
      removeItem: (id) => {
        set((state) => {
          const newItems = state.items.filter((item) => item.id !== id);
          return { 
            items: newItems,
            restaurantId: newItems.length === 0 ? null : state.restaurantId,
            restaurantName: newItems.length === 0 ? null : state.restaurantName,
          };
        });
      },
      
      updateQuantity: (id, quantity) => {
        if (quantity < 1) {
          get().removeItem(id);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity } : item
          ),
        }));
      },
      
      clearCart: () => set({ items: [], restaurantId: null, restaurantName: null }),
      
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      
      setCartOpen: (open) => set({ isOpen: open }),
      
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },
      
      getSubtotal: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },
      
      getTax: () => {
        return Math.round(get().getSubtotal() * TAX_RATE);
      },
      
      getDeliveryFee: () => {
        const subtotal = get().getSubtotal();
        return subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
      },
      
      getPlatformFee: () => PLATFORM_FEE,
      
      getTotalPrice: () => {
        return get().getSubtotal() + get().getTax() + get().getDeliveryFee() + get().getPlatformFee();
      },
    }),
    {
      name: 'zestbites-cart',
    }
  )
);
