import Link from 'next/link';
import { useRouter } from 'next/router';

export default function Navigation({ cartItemCount = 0 }) {
  const router = useRouter();

  return (
    <nav className="navigation">
      <div className="nav-brand">
        <Link href="/" className="nav-logo">
          <img src="/images/logo.jpg" alt="Oura Perfumes" className="brand-logo" />
          <span>Oura - Perfumes</span>
        </Link>
      </div>
      
          <div className="nav-links">
            <Link href="/" className={router.pathname === '/' ? 'active' : ''}>
              Products
            </Link>
          </div>
    </nav>
  );
}
