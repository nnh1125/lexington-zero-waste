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
  addItem: (itemId: string) => void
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
        set(() => ({
          startDate: start,
          endDate: end,
          items: {}, // reset items if dates change
        })),

      addItem: (itemId) =>
        set((state) => ({
          items: {
            ...state.items,
            [itemId]: (state.items[itemId] || 0) + 1,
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