import { MapPin, MessageCircle } from 'lucide-react';
import { WHATSAPP_CONFIG } from '../data/catalog';
import { buildWhatsAppUrl, type OrderItem } from '../utils/order';

interface BookingCtaAndFooterProps {
  orderItems: ReadonlyArray<OrderItem>;
  vehicleNote: string;
}

export function BookingCtaAndFooter({
  orderItems,
  vehicleNote,
}: BookingCtaAndFooterProps) {
  const whatsappUrl = buildWhatsAppUrl(orderItems, vehicleNote);

  return (
    <>
      {/* Final Conversion Callout */}
      <section className="relative overflow-hidden border-b border-white/10 bg-transparent py-16 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(217,4,41,0.16),transparent_65%)]"
        />

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-widest text-[#EF233C] uppercase">
            Atendimento em {WHATSAPP_CONFIG.city}
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl text-balance font-[family-name:var(--font-display)] text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.02] font-extrabold tracking-tight text-white uppercase">
            Pronto para deixar seu carro ou moto com visual de estúdio?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            Fale diretamente com a {WHATSAPP_CONFIG.brandName} pelo WhatsApp para
            confirmar o melhor horário para o seu veículo.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#D90429] px-8 py-3.5 text-sm font-bold tracking-wider text-white uppercase shadow-[0_0_32px_rgba(217,4,41,0.4)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EF233C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>Agendar no WhatsApp · {WHATSAPP_CONFIG.displayPhone}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Quiet, Clean Footer */}
      <footer className="bg-[#050507]/85 pb-24 pt-12 md:pb-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/aistudio/IMG_5663_72248483.png"
              alt="Garage Clean Car"
              className="h-11 w-11 rounded-full object-cover ring-1 ring-white/15"
              referrerPolicy="no-referrer"
            />
            <div>
              <p className="font-[family-name:var(--font-display)] text-xl font-extrabold tracking-wider text-white uppercase">
                GARAGE <span className="text-[#EF233C]">CLEAN CAR</span>
              </p>
              <p className="text-xs text-zinc-400">Estética Automotiva</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-zinc-300">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#EF233C]" aria-hidden="true" />
              <span>{WHATSAPP_CONFIG.city}</span>
            </span>
            <a
              href={WHATSAPP_CONFIG.baseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-zinc-200 transition-colors hover:text-[#EF233C]"
            >
              <MessageCircle className="h-4 w-4 text-[#EF233C]" aria-hidden="true" />
              <span>WhatsApp: {WHATSAPP_CONFIG.displayPhone}</span>
            </a>
          </div>

          <nav
            aria-label="Links do rodapé"
            className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-zinc-400"
          >
            <a href="#inicio" className="hover:text-white">
              Início
            </a>
            <a href="#estudio" className="hover:text-white">
              Estúdio
            </a>
            <a href="#experiencia-3d" className="hover:text-white">
              Experiência 3D
            </a>
            <a href="#catalogo" className="hover:text-white">
              Catálogo
            </a>
            <a href="#resumo-pedido" className="hover:text-white">
              Pedido
            </a>
          </nav>
        </div>

        <div className="mx-auto mt-8 max-w-7xl border-t border-white/10 px-4 pt-6 text-xs text-zinc-500 sm:px-6 lg:px-8">
          <p>
            © {new Date().getFullYear()} {WHATSAPP_CONFIG.brandName} ·{' '}
            {WHATSAPP_CONFIG.city}
          </p>
        </div>
      </footer>
    </>
  );
}
