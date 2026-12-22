import { ROUTE_HREF, type RouteName } from '../lib/route';

const TABS: { route: RouteName; label: string }[] = [
  { route: 'explore', label: 'Explore' },
  { route: 'palettes', label: 'Palettes' },
];

export function Tabs({ active }: { active: RouteName }) {
  return (
    <nav aria-label="Main" className="w-full md:w-auto">
      <ul className="flex rounded-full bg-soft p-1">
        {TABS.map((tab) => (
          <li key={tab.route} className="flex-1">
            <a
              href={ROUTE_HREF[tab.route]}
              aria-current={active === tab.route ? 'page' : undefined}
              className={`flex h-7.5 items-center justify-center rounded-full px-5 text-sm font-medium transition-colors ${
                active === tab.route
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
