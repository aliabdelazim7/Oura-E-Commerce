import { useMemo } from 'react';

export default function Cart({
  products,
  cart, // { [id]: quantity }
  onUpdateQty,
  onRemove,
  onCheckout
}) {
  const entries = useMemo(() => {
    return Object.entries(cart || {})
      .map(([id, quantity]) => {
        const p = products.find((x) => x.id === id);
        if (!p) return null;
        return { ...p, quantity };
      })
      .filter(Boolean);
  }, [cart, products]);

  const subtotal = useMemo(() => {
    return entries.reduce((sum, it) => sum + it.price * it.quantity, 0);
  }, [entries]);

  const formatEGP = (n) =>
    new Intl.NumberFormat('ar-EG', { style: 'currency', currency: 'EGP' }).format(n);

  const isEmpty = entries.length === 0;

  const clampQty = (id, q) => {
    const product = products.find((p) => p.id === id);
    if (!product) return 1;
    const max = product.stock;
    const next = Math.max(1, Math.min(q, max));
    return next;
  };

  return (
    <aside className="cart">
      <h2>Your cart</h2>
      <div className="cart-items">
        {isEmpty && <div className="muted">Cart is empty</div>}
        {!isEmpty &&
          entries.map((item) => {
            const max = item.stock;
            const decDisabled = item.quantity <= 1;
            const incDisabled = item.quantity >= max;

            return (
              <div className="cart-row" key={item.id}>
                <div>
                  <div className="cart-row-title">{item.name}</div>
                  <div className="cart-row-sub">
                    ${item.price.toFixed(2)} • In cart: {item.quantity} • Available: {max}
                  </div>
                </div>
                <div className="cart-row-actions">
                  <button
                    className="button"
                    onClick={() => onUpdateQty(item.id, clampQty(item.id, item.quantity - 1))}
                    disabled={decDisabled}
                    aria-label="Decrease"
                  >
                    −
                  </button>
                  <span className="muted" style={{ minWidth: 20, textAlign: 'center' }}>
                    {item.quantity}
                  </span>
                  <button
                    className="button"
                    onClick={() => onUpdateQty(item.id, clampQty(item.id, item.quantity + 1))}
                    disabled={incDisabled}
                    aria-label="Increase"
                  >
                    +
                  </button>
                  <button className="button" onClick={() => onRemove(item.id)}>
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
      </div>

      <div className="cart-summary">
        <div className="muted">Subtotal</div>
        <div className="total">
          <span>Total</span>
          <span>{formatEGP(subtotal)}</span>
        </div>
        <button
          className="button primary"
          disabled={isEmpty}
          onClick={() => onCheckout({ subtotal })}
        >
          Checkout
        </button>
      </div>
    </aside>
  );
}


