import Link from 'next/link';
import {
  ArrowRight,
  BarChart,
  Calculator,
  CookingPot,
  Dices,
  Drama,
  HeartHandshake,
  HeartPulse,
  Map,
  Mic,
  Plane,
  Swords,
  Tv,
  type LucideIcon,
} from 'lucide-react';
import {
  accessLabel,
  lifecycleLabel,
  persistenceLabel,
  type CatalogueIcon,
  type ProductManifestItem,
} from '@/app/lib/productManifest';

const ICONS: Record<CatalogueIcon, LucideIcon> = {
  drama: Drama,
  swords: Swords,
  mic: Mic,
  tv: Tv,
  'heart-handshake': HeartHandshake,
  plane: Plane,
  dices: Dices,
  calculator: Calculator,
  'cooking-pot': CookingPot,
  'heart-pulse': HeartPulse,
  'bar-chart': BarChart,
  map: Map,
};

const cardIconSize = 24;

export default function CatalogCard({ item }: { item: ProductManifestItem }) {
  const Icon = item.icon ? ICONS[item.icon] : null;
  const badges = [
    accessLabel(item.sensitivity),
    persistenceLabel(item.persistence),
    lifecycleLabel(item.lifecycle),
  ];

  return (
    <Link
      href={item.route}
      className="group block rounded-xl border border-border bg-surface-1 p-6 shadow-md transition-all duration-200 ease-in-out hover:shadow-xl hover:scale-[1.02] focus-ring"
    >
      <div className="flex items-start">
        {Icon && (
          <div className="mr-6 flex-shrink-0 text-accent">
            <Icon size={cardIconSize} className="text-accent" />
          </div>
        )}
        <div className="min-w-0">
          <h2 className="text-xl font-semibold">{item.title}</h2>
          <p className="mt-4 text-text-2">{item.description}</p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={`${item.title} access and status`}>
            {badges.map((badge) => (
              <li
                key={badge}
                className="rounded-full border border-border px-3 py-1 text-xs text-text-2"
              >
                {badge}
              </li>
            ))}
          </ul>
          {item.destination && (
            <p className="mt-3 text-sm text-text-3">
              {item.destination}
              {item.dateRange ? ` · ${item.dateRange}` : ''}
            </p>
          )}
        </div>
        <div className="ml-auto pl-4 flex-shrink-0">
          <ArrowRight size={24} className="text-text-3 transition-all duration-200 ease-in-out group-hover:translate-x-1 group-hover:text-accent" />
        </div>
      </div>
    </Link>
  );
}
