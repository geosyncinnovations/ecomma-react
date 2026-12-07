import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { cartTotal } from '../context/cartReducer.js';
import { formatPrice } from '../utils/format.js';

export default function Cart() {
  const { items, dispatch } = useCart();
  const [ordered, setOrdered] = useState(false);

  // Hide the confirmation as soon as the shopper starts a new cart
  useEffect(() => {
    if (items.length > 0) setOrdered(false);
  }, [items.length]);

  const checkout = () => {
    dispatch({ type: 'CLEAR' });
    setOrdered(true);
  };

  return (
    <section className="cart" aria-label="Shopping cart">
      <h2>Your cart</h2>
      {items.length === 0 ? (
        <p>{ordered ? 'Order placed. Thank you!' : 'Your cart is empty'}</p>
      ) : (
        <>
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <span>{item.name}</span>
                <span className="qty">
                  <button
                    className="secondary"
                    aria-label={`Decrease quantity of ${item.name}`}
                    onClick={() => dispatch({ type: 'SET_QTY', id: item.id, qty: item.qty - 1 })}
                  >
                    -
                  </button>
                  <span aria-label={`Quantity of ${item.name}`}>{item.qty}</span>
                  <button
                    className="secondary"
                    aria-label={`Increase quantity of ${item.name}`}
                    onClick={() => dispatch({ type: 'SET_QTY', id: item.id, qty: item.qty + 1 })}
                  >
                    +
                  </button>
                  <button
                    className="secondary"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => dispatch({ type: 'REMOVE', id: item.id })}
                  >
                    x
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <div className="total">
            <span>Total</span>
            <span data-testid="cart-total">{formatPrice(cartTotal(items))}</span>
          </div>
          <button onClick={checkout}>Checkout</button>
        </>
      )}
    </section>
  );
}
