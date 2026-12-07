import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import { useCart } from './context/CartContext.jsx';

const getCart = () => screen.getByRole('region', { name: 'Shopping cart' });

describe('App', () => {
  it('lists the products', () => {
    render(<App />);
    expect(screen.getByText('Wireless Headphones')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /add to cart/i })).toHaveLength(6);
  });

  it('starts with an empty cart', () => {
    render(<App />);
    expect(within(getCart()).getByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
  });

  it('adds a product to the cart and shows the total', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole('button', { name: /add to cart/i })[0]);

    const cart = getCart();
    expect(within(cart).getByText('Wireless Headphones')).toBeInTheDocument();
    expect(within(cart).getByTestId('cart-total')).toHaveTextContent('$79.99');
    expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
  });

  it('changes quantity with the + and - buttons', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getAllByRole('button', { name: /add to cart/i })[2]);

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Gaming Mouse' }));
    expect(within(getCart()).getByTestId('cart-total')).toHaveTextContent('$99.00');

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Gaming Mouse' }));
    expect(within(getCart()).getByTestId('cart-total')).toHaveTextContent('$49.50');
  });

  it('removes an item from the cart', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getAllByRole('button', { name: /add to cart/i })[0]);

    await user.click(screen.getByRole('button', { name: 'Remove Wireless Headphones' }));

    expect(within(getCart()).getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('places an order on checkout and clears the cart', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getAllByRole('button', { name: /add to cart/i })[0]);

    await user.click(screen.getByRole('button', { name: 'Checkout' }));

    expect(within(getCart()).getByText(/order placed/i)).toBeInTheDocument();
    expect(screen.getByTestId('cart-count')).toHaveTextContent('0');
  });

  it('filters products by search text', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'mouse');

    expect(screen.getByText('Gaming Mouse')).toBeInTheDocument();
    expect(screen.queryByText('Wireless Headphones')).not.toBeInTheDocument();
  });

  it('shows a message when nothing matches the search', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'zzz');

    expect(screen.getByText('No products found')).toBeInTheDocument();
  });
});

describe('useCart', () => {
  it('throws when used outside a CartProvider', () => {
    function Broken() {
      useCart();
      return null;
    }
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Broken />)).toThrow('useCart must be used within a CartProvider');
    spy.mockRestore();
  });
});
