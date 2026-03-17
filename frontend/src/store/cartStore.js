import { create } from 'zustand';

export const useCartStore = create((set, get) => ({
  items: [],
  lastOrder: null,

  addItem: (menuItem) => {
    const existing = get().items.find((item) => item.id === menuItem.id);

    if (existing) {
      set({
        items: get().items.map((item) =>
          item.id === menuItem.id ? { ...item, quantity: item.quantity + 1 } : item,
        ),
      });
      return;
    }

    set({ items: [...get().items, { ...menuItem, quantity: 1 }] });
  },

  removeItem: (menuItemId) => {
    set({ items: get().items.filter((item) => item.id !== menuItemId) });
  },

  changeQuantity: (menuItemId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(menuItemId);
      return;
    }

    set({
      items: get().items.map((item) =>
        item.id === menuItemId ? { ...item, quantity } : item,
      ),
    });
  },

  clearCart: () => set({ items: [] }),
  setLastOrder: (order) => set({ lastOrder: order }),

  total: () =>
    get().items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0,
    ),
}));
