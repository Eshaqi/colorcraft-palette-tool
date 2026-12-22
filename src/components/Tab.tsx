import type { RouteName } from '../lib/route';

const TABS: { route: RouteName; label: string; href: string }[] = [
  { route: 'explore', label: 'Explore', href: '#/' },
  { route: 'palettes', label: 'Palettes', href: '#/palettes' },
];

export function Tabs({ active }: { active: RouteName }) {
  return (
    <nav className="w-full md:w-auto" aria-label="Main">
      <ul className="flex rounded-full bg-soft p-1">
        {TABS.map((tab) => (
          <li className="flex-1" key={tab.route}>
            <a
              href={tab.href}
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
