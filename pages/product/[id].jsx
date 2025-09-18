import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Navigation from '../../components/Navigation';
import { products as initialProducts } from '../../data/products';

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

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;
  
  const [stockById, setStockById] = useState(null);
  const [cart, setCart] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [showCheckout, setShowCheckout] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '' });

  // Load persisted state
  useEffect(() => {
    const stored = loadState();
    const nextStock = {};
    if (stored?.stock) Object.assign(nextStock, stored.stock);
    setStockById(nextStock);
    if (stored?.cart) setCart(stored.cart);
  }, []);

  const products = useMemo(() => productsWithStock(stockById), [stockById]);
  const product = products.find(p => p.id === id);

  // Persist on change
  useEffect(() => {
    if (!products) return;
    const stock = {};
    products.forEach((p) => (stock[p.id] = p.stock));
    saveState({ stock, cart });
  }, [products, cart]);

  const cartItemCount = Object.values(cart).reduce((a, b) => a + b, 0);

  if (!product) {
    return (
      <div className="container">
        <Navigation cartItemCount={cartItemCount} />
        <div className="product-not-found">
          <h1>Product not found</h1>
          <p>The product you're looking for doesn't exist.</p>
          <Link href="/" className="button primary">Back to Products</Link>
        </div>
      </div>
    );
  }

  const currentQtyInCart = cart[product.id] || 0;
  const available = Math.max(0, product.stock - currentQtyInCart);

  const addToCart = () => {
    if (product.stock <= 0 || quantity <= 0) return;
    const maxAdd = Math.max(0, product.stock - currentQtyInCart);
    const add = Math.min(quantity, maxAdd);
    if (add <= 0) return;
    setCart((prev) => ({ ...prev, [product.id]: currentQtyInCart + add }));
  };

  const buyNow = () => {
    addToCart();
    setShowCheckout(true);
  };

  const submitOrder = async (e) => {
    e.preventDefault();
    if (!customer.name || !customer.phone || !customer.address) {
      alert('Please fill in your name, phone, and address.');
      return;
    }

    setSubmitting(true);
    
    // Simulate order processing
    setTimeout(() => {
      alert('Order Submitted');
      
      // Clear cart and reduce stock
      const updated = {};
      products.forEach((p) => {
        const reduce = p.id === product.id ? (currentQtyInCart + quantity) : 0;
        updated[p.id] = Math.max(0, p.stock - reduce);
      });
      setStockById(updated);
      setCart({});
      setShowCheckout(false);
      setCustomer({ name: '', phone: '', address: '' });
      setSubmitting(false);
    }, 1000);
  };

  return (
    <div className="container">
      <Navigation cartItemCount={cartItemCount} />
      
      <div className="breadcrumb">
        <Link href="/">Products</Link>
        <span>›</span>
        <span>{product.name}</span>
      </div>

      <div className="product-detail">
        <div className="product-gallery">
          <div className="product-image">
            <img src={product.image} alt={product.name} />
          </div>
        </div>

        <div className="product-info">
          <h1 className="product-title">{product.name}</h1>
          
          <div className="product-price">
            <span className="price">{product.price.toFixed(0)} EGP</span>
            <span className={`stock ${available > 0 ? (available <= 2 ? 'low' : 'ok') : 'none'}`}>
              {available > 0 ? `Available: ${available}` : 'Out of stock'}
            </span>
          </div>

          <div className="product-description">
            <p>Experience the luxury and elegance of {product.name}. This premium fragrance is crafted with the finest ingredients to deliver an unforgettable olfactory experience.</p>
            
            <div className="product-features">
              <h3>Product Details</h3>
              <ul>
                <li>Premium fragrance composition</li>
                <li>Long-lasting scent</li>
                <li>Elegant packaging</li>
                <li>Perfect for special occasions</li>
              </ul>
            </div>
          </div>

          <div className="product-actions">
            <div className="quantity-selector">
              <label htmlFor="quantity">Quantity:</label>
              <div className="qty">
                <button 
                  type="button" 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  −
                </button>
                <input
                  id="quantity"
                  type="number"
                  min="1"
                  max={available}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(available, parseInt(e.target.value) || 1)))}
                />
                <button 
                  type="button" 
                  onClick={() => setQuantity(Math.min(available, quantity + 1))}
                  disabled={quantity >= available}
                >
                  +
                </button>
              </div>
            </div>

            <div className="action-buttons">
              <button
                className="button primary"
                onClick={addToCart}
                disabled={available <= 0 || quantity <= 0 || quantity > available}
              >
                Add to Cart
              </button>
              <button
                className="button secondary"
                onClick={buyNow}
                disabled={available <= 0 || quantity <= 0 || quantity > available}
              >
                Buy Now
              </button>
            </div>
          </div>

          {currentQtyInCart > 0 && (
            <div className="cart-status">
              <p>You have {currentQtyInCart} of this item in your cart.</p>
              <Link href="/cart" className="button ghost">View Cart</Link>
            </div>
          )}
        </div>
      </div>

      {showCheckout && (
        <div className="modal-backdrop" onClick={() => !submitting && setShowCheckout(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <header>
              <h3>Checkout - {product.name}</h3>
              <button className="button ghost" onClick={() => setShowCheckout(false)} disabled={submitting}>
                Close
              </button>
            </header>

            <form className="form" onSubmit={submitOrder}>
              <div className="order-summary">
                <h4>Order Summary</h4>
                <div className="order-item">
                  <span>{product.name} × {quantity}</span>
                  <span>{(product.price * quantity).toFixed(0)} EGP</span>
                </div>
                <div className="order-total">
                  <span>Total</span>
                  <span>{(product.price * quantity).toFixed(0)} EGP</span>
                </div>
              </div>

              <div className="field">
                <label htmlFor="name">Name</label>
                <input 
                  id="name" 
                  value={customer.name} 
                  onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))} 
                  required 
                />
              </div>
              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input 
                  id="phone" 
                  value={customer.phone} 
                  onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))} 
                  required 
                />
              </div>
              <div className="field">
                <label htmlFor="address">Address</label>
                <textarea 
                  id="address" 
                  rows={3} 
                  value={customer.address} 
                  onChange={(e) => setCustomer((c) => ({ ...c, address: e.target.value }))} 
                  required 
                />
              </div>

              <div className="actions">
                <button type="button" className="button" onClick={() => setShowCheckout(false)} disabled={submitting}>
                  Cancel
                </button>
                <button type="submit" className="button primary" disabled={submitting}>
                  {submitting ? 'Placing order…' : `Place order (${(product.price * quantity).toFixed(0)} EGP)`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
