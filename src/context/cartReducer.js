export const initialState = { items: [] };

export function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const existing = state.items.find((i) => i.id === action.product.id);
      if (existing) {
        return {
          items: state.items.map((i) => (i.id === existing.id ? { ...i, qty: i.qty + 1 } : i)),
        };
      }
      return { items: [...state.items, { ...action.product, qty: 1 }] };
    }
    case 'REMOVE':
      return { items: state.items.filter((i) => i.id !== action.id) };
    case 'SET_QTY': {
      if (action.qty <= 0) {
        return { items: state.items.filter((i) => i.id !== action.id) };
      }
      return {
        items: state.items.map((i) => (i.id === action.id ? { ...i, qty: action.qty } : i)),
      };
    }
    case 'CLEAR':
      return initialState;
    default:
      return state;
  }
}

export const cartTotal = (items) => items.reduce((sum, i) => sum + i.price * i.qty, 0);

export const cartCount = (items) => items.reduce((n, i) => n + i.qty, 0);
