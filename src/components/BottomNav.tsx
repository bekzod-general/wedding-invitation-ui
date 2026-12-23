import React from 'react';
import { useTranslation } from 'react-i18next';
import { Language } from '../data/weddingData';
import { Heart, MapPin, MessageSquare } from 'lucide-react';

interface BottomNavProps {
  language?: Language;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeSection,
  onNavigate,
}) => {
  const { t } = useTranslation();

  const items = [
    {
      id: 'celebration',
      label: t('bottomNav.ceremony'),
      sublabel: t('nav.invitation'),
      icon: Heart,
    },
    {
      id: 'venue',
      label: t('bottomNav.venue'),
      sublabel: t('nav.venue'),
      icon: MapPin,
    },
    {
      id: 'wishes',
      label: t('bottomNav.wishes'),
      sublabel: t('nav.wishes'),
      icon: MessageSquare,
    },
  ];

  return (
    <nav
      className="floating-nav"
      aria-label={t('nav.navigation')}
    >
      <div className="max-w-md mx-auto grid grid-cols-3 gap-1">
        {items.map((item) => {
          const isActive = activeSection === item.id;
          const IconComponent = item.icon;

          return (
            <button
              key={item.id}
              aria-current={isActive ? 'location' : undefined}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2 rounded-full transition-colors btn-tactile ${
                isActive ? 'bg-velvet text-champagne shadow-sm' : 'text-champagne-muted hover:bg-velvet/40'
              }`}
            >
              <IconComponent size={18} strokeWidth={isActive ? 2 : 1.6} />
              <span className="text-[11px] sm:text-xs">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
