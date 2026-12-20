import { Link } from 'react-router-dom';
import { MapPin, Sprout } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-[#E7ECE7] mt-16">
      <div className="container mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3 text-center md:text-left">
            <div className="w-10 h-10 rounded-xl bg-[#DCEBDD] text-[#246B45] flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <p className="text-lg font-bold text-[#1D2922]">
                Agri<span className="text-[#246B45]">Lens</span>
              </p>
              <p className="text-xs text-[#78847B]">Smart Greenhouse Ecosystem for a Better Future</p>
              <p className="text-[11px] text-[#246B45] font-medium inline-flex items-center justify-center md:justify-start gap-1 mt-1">
                <MapPin className="w-3 h-3 shrink-0" />
                Beroperasi di kawasan Telkom University & Podomoro Park
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-5 text-xs font-semibold text-[#78847B]">
            <Link to="/marketplace" className="hover:text-[#246B45] transition-colors">
              Marketplace
            </Link>
            <Link to="/lens-ai" className="hover:text-[#246B45] transition-colors">
              AI Camera
            </Link>
            <Link to="/module" className="hover:text-[#246B45] transition-colors">
              Modul Edukasi
            </Link>
            <Link to="/news" className="hover:text-[#246B45] transition-colors">
              Berita
            </Link>
            <Link to="/forum" className="hover:text-[#246B45] transition-colors">
              Forum Diskusi
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E7ECE7] text-center text-xs text-[#78847B]">
          &copy; {new Date().getFullYear()} AgriLens Project. Modern Natural Agritech Platform.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
