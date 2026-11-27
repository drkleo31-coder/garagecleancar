import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  itemCount: number;
  onOpenOrderDrawer: () => void;
}

const NAV_LINKS = [
  { href: '#inicio', label: 'Início' },
  { href: '#estudio', label: 'Estúdio' },
  { href: '#experiencia-3d', label: 'Experiência 3D' },
  { href: '#catalogo', label: 'Catálogo' },
] as const;

export function Navbar({ itemCount, onOpenOrderDrawer }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#060608]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#inicio"
          className="flex min-w-0 shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EF233C] sm:gap-3"
        >
          <img
            src="/assets/aistudio/IMG_5663_72248483.png"
            alt="Emblema Garage Clean Car"
            className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-white/15 sm:h-9 sm:w-9"
            referrerPolicy="no-referrer"
          />
          <span className="font-[family-name:var(--font-display)] text-lg font-extrabold tracking-wider text-white uppercase sm:text-2xl">
            GARAGE <span className="text-[#EF233C]">CLEAN CAR</span>
          </span>
        </a>

        {/* Zone 2: Concise single-line desktop nav links */}
        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative shrink-0 whitespace-nowrap py-1 text-sm font-medium text-zinc-300 transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EF233C]"
            >
              {link.label}
              <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#EF233C] transition-transform duration-200 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenOrderDrawer}
            aria-label={
              itemCount > 0
                ? `Abrir resumo do pedido com ${itemCount} ${itemCount === 1 ? 'serviço' : 'serviços'}`
                : 'Abrir resumo do pedido'
            }
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#D90429] px-3 text-xs font-semibold tracking-wide text-white uppercase shadow-[0_0_20px_rgba(217,4,41,0.28)] transition-all duration-200 hover:bg-[#EF233C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-2 sm:px-4 sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Pedido</span>
            <span
              data-testid="navbar-order-count"
              className="inline-flex min-w-5 items-center justify-center rounded bg-black/35 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-xs font-bold tabular-nums"
            >
              {itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-200 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF233C] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Panel */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navegação móvel"
          className="border-t border-white/10 bg-[#0A0B0E] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/5 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
