import { useState } from 'react';
import { products } from '../data/products.js';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';

export default function ProductList() {
  const { dispatch } = useCart();
  const [query, setQuery] = useState('');

  const visible = products.filter((p) =>
    p.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <section aria-label="Products">
      <h2>Products</h2>
      <input
        type="search"
        placeholder="Search products"
        aria-label="Search products"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {visible.length === 0 ? (
        <p>No products found</p>
      ) : (
        <ul className="grid">
          {visible.map((p) => (
            <li key={p.id} className="card">
              <h3>{p.name}</h3>
              <p className="muted">{p.category}</p>
              <p className="price">{formatPrice(p.price)}</p>
              <button onClick={() => dispatch({ type: 'ADD', product: p })}>Add to cart</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
