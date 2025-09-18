import { useMemo, useState, memo, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function ProductCard({ product, currentQtyInCart = 0, onAdd }) {
  const [localQty, setLocalQty] = useState(1);
  const available = Math.max(0, product.stock - currentQtyInCart);

  const stockClass = useMemo(() => {
    if (available <= 0) return 'stock none';
    if (available <= 2) return 'stock low';
    return 'stock ok';
  }, [available]);

  const clamp = (val) => Math.min(Math.max(val, 1), Math.max(available, 1));

  const inc = () => setLocalQty((q) => clamp(q + 1));
  const dec = () => setLocalQty((q) => clamp(q - 1));
  const onChange = (e) => {
    const n = parseInt(e.target.value || '0', 10);
    if (!Number.isFinite(n)) return;
    setLocalQty(clamp(n));
  };

  const addDisabled = available <= 0 || localQty <= 0 || localQty > available;

  return (
    <div className="card">
      <Link href={`/product/${product.id}`} className="card-link">
        <div className="card-media">
          <img src={product.image} alt={product.name} />
        </div>
        <div className="card-body">
          <div className="card-title">{product.name}</div>
          <div className="card-meta">
            <div className="price">{product.price.toFixed(0)} EGP</div>
            <div className={stockClass}>
              {available > 0 ? `Available: ${available}` : 'Out of stock'}
            </div>
          </div>
        </div>
      </Link>
      <div className="card-actions">
        <div className="qty">
          <button type="button" onClick={dec} aria-label="Decrease">−</button>
          <input
            aria-label="Quantity"
            className="qty-value"
            value={localQty}
            onChange={onChange}
            inputMode="numeric"
            pattern="[0-9]*"
            style={{ width: 36, background: 'transparent', border: 'none', color: 'inherit', textAlign: 'center' }}
          />
          <button type="button" onClick={inc} aria-label="Increase">+</button>
        </div>
        <button
          className="button primary"
          onClick={() => onAdd(product.id, localQty)}
          disabled={addDisabled}
        >
          Add to cart
        </button>
      </div>
    </div>
  );
}