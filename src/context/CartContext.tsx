import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Dish } from '../data/menuData';

export const DELIVERY_FEE_KD = 0.5;

export interface CartItem {
  dish: Dish;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  itemsTotalKD: number;
  deliveryFeeKD: number;
  grandTotalKD: number;
  cartBumpKey: number;
  addItem: (dish: Dish, quantity: number) => void;
  updateQuantity: (dishId: string, nextQuantity: number) => void;
  removeItem: (dishId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartBumpKey, setCartBumpKey] = useState<number>(0);

  const addItem = useCallback((dish: Dish, quantity: number) => {
    if (quantity <= 0) return;
    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.dish.id === dish.id);
      if (existingIndex !== -1) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { dish, quantity }];
    });
    setCartBumpKey((k) => k + 1);
  }, []);

  const removeItem = useCallback((dishId: string) => {
    setItems((prev) => prev.filter((i) => i.dish.id !== dishId));
    setCartBumpKey((k) => k + 1);
  }, []);

  const updateQuantity = useCallback(
    (dishId: string, nextQuantity: number) => {
      if (nextQuantity <= 0) {
        removeItem(dishId);
        return;
      }
      setItems((prev) =>
        prev.map((item) =>
          item.dish.id === dishId
            ? { ...item, quantity: Math.min(99, nextQuantity) }
            : item
        )
      );
      setCartBumpKey((k) => k + 1);
    },
    [removeItem]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setCartBumpKey((k) => k + 1);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const itemsTotalKD = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.dish.priceKD * item.quantity,
        0
      ),
    [items]
  );

  const deliveryFeeKD = items.length > 0 ? DELIVERY_FEE_KD : 0;
  const grandTotalKD = itemsTotalKD + deliveryFeeKD;

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      itemsTotalKD,
      deliveryFeeKD,
      grandTotalKD,
      cartBumpKey,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalItems,
      itemsTotalKD,
      deliveryFeeKD,
      grandTotalKD,
      cartBumpKey,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside a CartProvider');
  }
  return ctx;
}
