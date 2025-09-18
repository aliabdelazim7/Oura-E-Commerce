import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import ProductCard from '../components/ProductCard';
import SidebarCart from '../components/SidebarCart';
import Navigation from '../components/Navigation';
import { products as initialProducts } from '../data/products';

const STORAGE_KEY = 'oura-state';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

function productsWithStock(stock) {
  return initialProducts.map((p) => ({
    ...p,
    stock: typeof stock?.[p.id] === 'number' ? stock[p.id] : p.stock
  }));
}

export default function Home() {
  const [stockById, setStockById] = useState(null); // { id: stock }
  const [cart, setCart] = useState({}); // { id: quantity }
  const [showCheckout, setShowCheckout] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' });
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load persisted state
  useEffect(() => {
    const stored = loadState();
    const nextStock = {};
    if (stored?.stock) Object.assign(nextStock, stored.stock);
    setStockById(nextStock);
    if (stored?.cart) setCart(stored.cart);
  }, []);

  const products = useMemo(() => productsWithStock(stockById), [stockById]);

  // Persist on change
  useEffect(() => {
    if (!products) return;
    const stock = {};
    products.forEach((p) => (stock[p.id] = p.stock));
    saveState({ stock, cart });
  }, [products, cart]);

  const addToCart = (id, qty) => {
    const p = products.find((x) => x.id === id);
    if (!p || p.stock <= 0) return;
    const currentQty = cart[id] || 0;
    const maxAdd = Math.max(0, p.stock - currentQty);
    const add = Math.min(qty, maxAdd);
    if (add <= 0) return;
    
    const newCart = { ...cart, [id]: currentQty + add };
    console.log('Adding to cart:', { id, qty, currentQty, add, newCart });
    setCart(newCart);
    setIsCartOpen(true); // Open cart when item is added
  };

  const updateQty = (id, qty) => {
    const p = products.find((x) => x.id === id);
    if (!p) return;
    const next = Math.max(1, Math.min(qty, p.stock));
    setCart((prev) => ({ ...prev, [id]: next }));
  };

  const removeFromCart = (id) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const subtotal = useMemo(() => {
    return Object.entries(cart).reduce((sum, [id, q]) => {
      const p = products.find((x) => x.id === id);
      if (!p) return sum;
      return sum + p.price * q;
    }, 0);
  }, [cart, products]);

  const toLineItems = () => {
    return Object.entries(cart).map(([id, quantity]) => {
      const p = products.find((x) => x.id === id);
      return { id, name: p?.name || id, price: p?.price || 0, quantity };
    });
  };

  const clearCartAndReduceStock = () => {
    const updated = {};
    products.forEach((p) => {
      const reduce = cart[p.id] || 0;
      updated[p.id] = Math.max(0, p.stock - reduce);
    });
    setStockById(updated);
    setCart({});
  };

  const handleCheckout = async () => {
    setShowCheckout(true);
  };

  const submitOrder = async (e) => {
    e.preventDefault();
    if (!customer.name || !customer.phone || !customer.address) {
      alert('Please fill in your name, phone, and address.');
      return;
    }
    const items = toLineItems();
    if (items.length === 0) return;

    setSubmitting(true);
    
    // Simulate order processing
    setTimeout(() => {
      alert('Order Submitted');
      clearCartAndReduceStock();
      setShowCheckout(false);
      setCustomer({ name: '', phone: '', address: '' });
      setSubmitting(false);
    }, 1000);
  };

  const cartItemCount = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div className="container">
      <Navigation cartItemCount={cartItemCount} />

      <main>
          <div className="section shipping-offer">
            <h2>🚚 Free Shipping Everywhere!</h2>
            <p>Enjoy complimentary shipping on all orders across Egypt. No minimum purchase required!</p>
          </div>

          <div className="perfume-sections">
            {products.map((p) => {
              const currentQtyInCart = cart[p.id] || 0;
              const available = Math.max(0, p.stock - currentQtyInCart);
              
              return (
                <div key={p.id} className="perfume-section">
                  <Link href={`/product/${p.id}`} className="perfume-link">
                    <div className="perfume-image">
                      <img src={p.image} alt={p.name} />
                    </div>
                    <div className="perfume-content">
                      <h3 className="perfume-title">{p.name}</h3>
                      <p className="perfume-description">
                        {p.id === 'black-afphano' && "A mysterious and sophisticated fragrance that captures the essence of the night. Rich, deep, and unforgettable."}
                        {p.id === 'stronger-with-you' && "A bold and confident scent that empowers you throughout the day. Fresh, modern, and irresistibly attractive."}
                        {p.id === 'tobacco-vanilla' && "A warm and luxurious blend of sweet vanilla and rich tobacco. Perfect for those who appreciate refined elegance."}
                        {p.id === 'bleu-de-chanel' && "A timeless classic that embodies sophistication and charm. Fresh, woody, and eternally stylish."}
                      </p>
                      <div className="perfume-price">{p.price.toFixed(0)} EGP</div>
                      <div className="perfume-stock">
                        {available > 0 ? `Available: ${available}` : 'Out of stock'}
                      </div>
                    </div>
                  </Link>
                  
                  <div className="perfume-actions">
                    <div className="perfume-qty">
                      <button 
                        type="button" 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          addToCart(p.id, 1);
                        }}
                        disabled={available <= 0}
                        className="button primary"
                      >
                        Add to Cart
                      </button>
                    </div>
                    {currentQtyInCart > 0 && (
                      <div className="cart-indicator">
                        <span>In cart: {currentQtyInCart}</span>
                        <button 
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            removeFromCart(p.id);
                          }}
                          className="button remove"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="section quote-section">
            <h2>About Oura Perfumes</h2>
            <p>"Oura Perfumes represents the perfect harmony between luxury and accessibility. Each fragrance is carefully crafted to capture the essence of elegance, making premium scents available to everyone. We believe that everyone deserves to experience the transformative power of a beautiful fragrance."</p>
          </div>
      </main>

      <SidebarCart
        products={products}
        cart={cart}
        onUpdateQty={updateQty}
        onRemove={removeFromCart}
        onCheckout={handleCheckout}
        isOpen={isCartOpen}
        onToggle={() => setIsCartOpen(!isCartOpen)}
      />

      {showCheckout && (
        <div className="modal-backdrop" onClick={() => !submitting && setShowCheckout(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <header>
              <h3>Checkout</h3>
              <button className="button ghost" onClick={() => setShowCheckout(false)} disabled={submitting}>
                Close
              </button>
            </header>

            <form className="form" onSubmit={submitOrder}>
              <div className="field">
                <label htmlFor="name">Name</label>
                <input id="name" value={customer.name} onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input id="phone" value={customer.phone} onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="address">Address</label>
                <textarea id="address" rows={3} value={customer.address} onChange={(e) => setCustomer((c) => ({ ...c, address: e.target.value }))} />
              </div>

              <div className="hr" />

              <div className="actions">
                <button type="button" className="button" onClick={() => setShowCheckout(false)} disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" className="button primary" disabled={submitting || subtotal <= 0}>
                  {submitting ? 'Placing order…' : `Place order (${subtotal.toFixed(0)} EGP)`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


