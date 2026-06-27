import { Mail, Facebook, Twitter, Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-neutral-900 text-neutral-400 py-8">
      <div className="container-custom">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3">
            <img src="/logo/spoku-open-circle-256x256.webp" alt="SPOKU" className="w-9 h-9" />
            <div>
              <h2 className="text-lg font-display font-bold text-white leading-none">SPOKU</h2>
              <p className="text-xs text-neutral-500">Bantu. Sumbang. Berikan.</p>
            </div>
          </Link>

          {/* Links */}
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            <Link to="/about" className="hover:text-primary-400 transition-colors">Tentang Kami</Link>
            <Link to="/campaigns" className="hover:text-primary-400 transition-colors">Kempen</Link>
            <Link to="/contact" className="hover:text-primary-400 transition-colors">Hubungi</Link>
            <Link to="/terms" className="hover:text-primary-400 transition-colors">Terma</Link>
            <Link to="/privacy" className="hover:text-primary-400 transition-colors">Privasi</Link>
          </nav>

          {/* Contact + Social */}
          <div className="flex items-center gap-4">
            <a href="mailto:support@spoku.my" className="flex items-center gap-1.5 text-sm hover:text-primary-400 transition-colors">
              <Mail className="w-4 h-4" />
              support@spoku.my
            </a>
            <div className="flex items-center gap-2">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary-400 transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary-400 transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary-400 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-neutral-800 mt-6 pt-4 text-center text-xs text-neutral-600">
          © {new Date().getFullYear()} SPOKU. Hak Cipta Terpelihara.
        </div>
      </div>
    </footer>
  );
};
