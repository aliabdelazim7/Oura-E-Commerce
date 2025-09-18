import { useMemo, useState } from 'react';
import { useRouter } from 'next/router';

function formatEGP(amount) {
  return new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency: 'EGP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

export default function SidebarCart({ 
  products, 
  cart, 
  onUpdateQty, 
  onRemove, 
  onCheckout,
  isOpen,
  onToggle 
}) {
  const router = useRouter();

  const cartItems = useMemo(() => {
    return Object.entries(cart || {})
      .map(([id, quantity]) => {
        const p = products.find((x) => x.id === id);
        if (!p) return null;
        return { ...p, quantity };
      })
      .filter(Boolean);
  }, [cart, products]);

  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cartItems]);

  const cartItemCount = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <>
      {/* Cart Toggle Button */}
      <button 
        className="cart-toggle"
        onClick={onToggle}
        aria-label="Toggle cart"
      >
        <span className="cart-icon">🛒</span>
        {cartItemCount > 0 && (
          <span className="cart-badge">{cartItemCount}</span>
        )}
      </button>

      {/* Cart Sidebar */}
      <div className={`cart-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="cart-sidebar-header">
          <h3>Shopping Cart ({cartItemCount})</h3>
          <button 
            className="cart-close"
            onClick={onToggle}
            aria-label="Close cart"
          >
            ×
          </button>
        </div>

        <div className="cart-sidebar-content">
          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <p>Your cart is empty</p>
              <button 
                className="button primary"
                onClick={() => {
                  onToggle();
                  router.push('/');
                }}
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {cartItems.map((item) => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-image">
                      <img src={item.image} alt={item.name} />
                    </div>
                    <div className="cart-item-details">
                      <h4>{item.name}</h4>
                      <div className="cart-item-price">{formatEGP(item.price)}</div>
                      <div className="cart-item-qty">
                        <button 
                          onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button 
                          onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button 
                      className="cart-item-remove"
                      onClick={() => onRemove(item.id)}
                      aria-label="Remove item"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <div className="cart-total">
                  <span>Total: {formatEGP(subtotal)}</span>
                </div>
                <button 
                  className="button primary checkout-btn"
                  onClick={onCheckout}
                >
                  Checkout
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Cart Overlay */}
      {isOpen && (
        <div 
          className="cart-overlay"
          onClick={onToggle}
        />
      )}
    </>
  );
}

