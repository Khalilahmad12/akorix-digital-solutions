import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';

interface NotFoundPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <section className="min-h-[75vh] bg-stone-50 text-stone-900 pt-28 pb-20 flex items-center">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/80 border border-amber-200 text-amber-900 text-xs font-bold uppercase tracking-wider mb-6">
          <Compass className="w-3.5 h-3.5 text-amber-700" />
          <span>404 — Page Not Found</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-stone-950 mb-4">
          We couldn’t find that page.
        </h1>

        <p className="text-sm sm:text-base text-stone-600 max-w-xl mx-auto mb-8 leading-relaxed">
          The page you are looking for may have been moved, renamed, or does not exist. Explore our core pages below or return to the homepage.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs sm:text-sm uppercase tracking-wider shadow-sm hover:shadow-md transition-all inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </a>

          <a
            href="/services"
            onClick={(e) => handleLinkClick(e, '/services')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-stone-950 hover:bg-stone-900 text-amber-300 hover:text-amber-200 font-bold text-xs sm:text-sm uppercase tracking-wider shadow-sm transition-all inline-flex items-center justify-center gap-2 border border-stone-800"
          >
            <span>Explore Services</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="pt-6 border-t border-stone-200 flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-stone-600">
          <a
            href="/about"
            onClick={(e) => handleLinkClick(e, '/about')}
            className="hover:text-amber-700 transition-colors"
          >
            About Us
          </a>
          <span className="text-stone-300">•</span>
          <a
            href="/projects"
            onClick={(e) => handleLinkClick(e, '/projects')}
            className="hover:text-amber-700 transition-colors"
          >
            Projects
          </a>
          <span className="text-stone-300">•</span>
          <a
            href="/process"
            onClick={(e) => handleLinkClick(e, '/process')}
            className="hover:text-amber-700 transition-colors"
          >
            Process
          </a>
          <span className="text-stone-300">•</span>
          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, '/contact')}
            className="hover:text-amber-700 transition-colors"
          >
            Contact
          </a>
        </div>
      </div>
    </section>
  );
};
