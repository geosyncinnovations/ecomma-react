import { CartProvider, useCart } from './context/CartContext.jsx';
import { cartCount } from './context/cartReducer.js';
import ProductList from './components/ProductList.jsx';
import Cart from './components/Cart.jsx';

function Header() {
  const { items } = useCart();
  return (
    <header>
      <h1>React Shop</h1>
      <span>
        Cart: <strong data-testid="cart-count">{cartCount(items)}</strong>
      </span>
    </header>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Header />
      <main>
        <ProductList />
        <Cart />
      </main>
    </CartProvider>
  );
}
