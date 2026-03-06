import { create } from "zustand"
import { persist } from "zustand/middleware"

type CartItem = {
  itemId: string
  quantity: number
}

type BorrowCartState = {
  startDate: string | null
  endDate: string | null
  items: Record<string, number>

  setDates: (start: string, end: string) => void
  addItem: (itemId: string, quantity?: number) => void
  removeItem: (itemId: string) => void
  setQuantity: (itemId: string, qty: number) => void
  clearCart: () => void
}

export const useBorrowCart = create<BorrowCartState>()(
  persist(
    (set) => ({
      startDate: null,
      endDate: null,
      items: {},

      setDates: (start, end) =>
        set((state) => {
          const datesChanged = state.startDate !== start || state.endDate !== end;
          return {
            startDate: start,
            endDate: end,
            ...(datesChanged ? { items: {} } : {}),
          };
        }),

      addItem: (itemId, quantity = 1) =>
        set((state) => ({
          items: {
            ...state.items,
            [itemId]: (state.items[itemId] || 0) + quantity,
          },
        })),

      removeItem: (itemId) =>
        set((state) => {
          const newItems = { ...state.items }
          delete newItems[itemId]
          return { items: newItems }
        }),

      setQuantity: (itemId, qty) =>
        set((state) => ({
          items: {
            ...state.items,
            [itemId]: qty,
          },
        })),

      clearCart: () =>
        set({
          startDate: null,
          endDate: null,
          items: {},
        }),
    }),
    {
      name: "borrow-cart-storage", // localStorage key
    }
  )
)