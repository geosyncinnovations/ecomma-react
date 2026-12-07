import { describe, it, expect } from 'vitest';
import { cartReducer, initialState, cartTotal, cartCount } from './cartReducer.js';

const mouse = { id: 3, name: 'Gaming Mouse', price: 10 };
const stand = { id: 5, name: 'Laptop Stand', price: 5.5 };

describe('cartReducer', () => {
  it('adds a new product with qty 1', () => {
    const state = cartReducer(initialState, { type: 'ADD', product: mouse });
    expect(state.items).toEqual([{ ...mouse, qty: 1 }]);
  });

  it('increments qty when the product is already in the cart', () => {
    let state = cartReducer(initialState, { type: 'ADD', product: mouse });
    state = cartReducer(state, { type: 'ADD', product: mouse });
    expect(state.items).toHaveLength(1);
    expect(state.items[0].qty).toBe(2);
  });

  it('removes a product', () => {
    let state = cartReducer(initialState, { type: 'ADD', product: mouse });
    state = cartReducer(state, { type: 'REMOVE', id: mouse.id });
    expect(state.items).toEqual([]);
  });

  it('sets a quantity', () => {
    let state = cartReducer(initialState, { type: 'ADD', product: mouse });
    state = cartReducer(state, { type: 'SET_QTY', id: mouse.id, qty: 4 });
    expect(state.items[0].qty).toBe(4);
  });

  it('removes the product when quantity is set to zero', () => {
    let state = cartReducer(initialState, { type: 'ADD', product: mouse });
    state = cartReducer(state, { type: 'SET_QTY', id: mouse.id, qty: 0 });
    expect(state.items).toEqual([]);
  });

  it('clears the cart', () => {
    let state = cartReducer(initialState, { type: 'ADD', product: mouse });
    state = cartReducer(state, { type: 'CLEAR' });
    expect(state).toEqual(initialState);
  });

  it('ignores unknown actions', () => {
    expect(cartReducer(initialState, { type: 'NOPE' })).toBe(initialState);
  });
});

describe('cart selectors', () => {
  const items = [
    { ...mouse, qty: 2 },
    { ...stand, qty: 1 },
  ];

  it('computes the total', () => {
    expect(cartTotal(items)).toBe(25.5);
  });

  it('counts the items', () => {
    expect(cartCount(items)).toBe(3);
  });
});
