import { useEffect } from 'react';
import {
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { WHATSAPP_CONFIG } from '../data/catalog';
import {
  buildWhatsAppUrl,
  calculateOrderTotals,
  formatBRL,
  type OrderItem,
} from '../utils/order';

interface OrderSummaryProps {
  items: ReadonlyArray<OrderItem>;
  vehicleNote: string;
  onChangeVehicleNote: (value: string) => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearOrder: () => void;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  onOpenDrawer: () => void;
}

interface OrderPanelBodyProps {
  items: ReadonlyArray<OrderItem>;
  vehicleNote: string;
  onChangeVehicleNote: (value: string) => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearOrder: () => void;
  onJumpToCatalog?: () => void;
  inputId: string;
}

function OrderPanelBody({
  items,
  vehicleNote,
  onChangeVehicleNote,
  onUpdateQuantity,
  onRemoveItem,
  onClearOrder,
  onJumpToCatalog,
  inputId,
}: OrderPanelBodyProps) {
  const { itemCount, formattedTotal } = calculateOrderTotals(items);
  const whatsappUrl = buildWhatsAppUrl(items, vehicleNote);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-black/25 px-6 py-12 text-center">
        <ShoppingBag className="h-10 w-10 text-zinc-500" aria-hidden="true" />
        <p className="mt-4 text-base font-semibold text-white">
          Seu pedido ainda está vazio
        </p>
        <p className="mt-1.5 max-w-sm text-sm text-zinc-400">
          Selecione os serviços e o tipo de veículo no catálogo inteligente para
          calcular o valor total e agendar pelo WhatsApp.
        </p>
        <a
          href="#catalogo"
          onClick={onJumpToCatalog}
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D90429] px-5 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#EF233C]"
        >
          Explorar Catálogo
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs font-medium tracking-wider text-zinc-400 uppercase">
          {itemCount} {itemCount === 1 ? 'serviço selecionado' : 'serviços selecionados'}
        </span>
        <button
          type="button"
          onClick={onClearOrder}
          className="cursor-pointer text-xs font-medium text-zinc-400 underline-offset-4 transition-colors hover:text-[#EF233C] hover:underline"
        >
          Limpar pedido
        </button>
      </div>

      <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-black/35">
        {items.map((item) => {
          const itemDisplayName = item.vehicleLabel
            ? `${item.serviceName} (${item.vehicleLabel})`
            : item.serviceName;
          return (
            <li
              key={item.key}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="font-semibold text-white">{item.serviceName}</p>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                  {item.vehicleLabel && <span>{item.vehicleLabel}</span>}
                  {item.vehicleLabel && <span aria-hidden="true">·</span>}
                  <span className="font-[family-name:var(--font-mono)] tabular-nums">
                    {formatBRL(item.unitPriceCents)} cada
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="flex items-center rounded-lg border border-white/15 bg-[#0D0E12]">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.key, -1)}
                    aria-label={`Diminuir quantidade de ${itemDisplayName}`}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center text-zinc-300 transition-colors hover:text-white"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="min-w-8 text-center font-[family-name:var(--font-mono)] text-xs font-bold text-white tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(item.key, 1)}
                    aria-label={`Aumentar quantidade de ${itemDisplayName}`}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center text-zinc-300 transition-colors hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <span className="min-w-[84px] text-right font-[family-name:var(--font-mono)] text-sm font-bold text-white tabular-nums">
                  {formatBRL(item.unitPriceCents * item.quantity)}
                </span>

                <button
                  type="button"
                  onClick={() => onRemoveItem(item.key)}
                  aria-label={`Remover ${itemDisplayName}`}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-[#EF233C]/50 hover:bg-[#D90429]/20 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Optional Vehicle Model / Note */}
      <div>
        <label
          htmlFor={inputId}
          className="block text-xs font-medium tracking-wide text-zinc-300"
        >
          Seu nome, modelo do carro/moto ou observação (opcional)
        </label>
        <input
          id={inputId}
          type="text"
          value={vehicleNote}
          onChange={(e) => onChangeVehicleNote(e.target.value)}
          placeholder="Ex: João — Honda Civic Preto, preferência para sexta"
          maxLength={140}
          className="mt-2 min-h-[44px] w-full rounded-xl border border-white/15 bg-black/50 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#EF233C] focus:outline-none"
        />
      </div>

      {/* Total & WhatsApp Dispatch */}
      <div className="rounded-xl border border-white/15 bg-[#12141B] p-5">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-sm font-medium text-zinc-300">
            Valor total estimado
          </span>
          <span
            data-testid="order-total-value"
            className="font-[family-name:var(--font-mono)] text-2xl font-extrabold text-white tabular-nums sm:text-3xl"
          >
            {formattedTotal}
          </span>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#D90429] px-6 py-3.5 text-sm font-bold tracking-wider text-white uppercase shadow-[0_8px_28px_rgba(217,4,41,0.38)] transition-all duration-150 hover:bg-[#EF233C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span>Continuar pelo WhatsApp</span>
        </a>

        <p className="mt-3 text-center text-xs text-zinc-400">
          Enviaremos sua lista completa para {WHATSAPP_CONFIG.displayPhone} confirmar o
          agendamento em {WHATSAPP_CONFIG.city}.
        </p>
      </div>
    </div>
  );
}

export function OrderSummarySection({
  items,
  vehicleNote,
  onChangeVehicleNote,
  onUpdateQuantity,
  onRemoveItem,
  onClearOrder,
  drawerOpen,
  onCloseDrawer,
  onOpenDrawer,
}: OrderSummaryProps) {
  const { itemCount, formattedTotal } = calculateOrderTotals(items);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, onCloseDrawer]);

  return (
    <>
      {/* Dedicated In-Page Order Summary Section */}
      <section
        id="resumo-pedido"
        className="relative border-b border-white/10 bg-[#08090C]/65 py-16 sm:py-24"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-widest text-[#EF233C] uppercase">
                Seu Atendimento
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2rem,3.8vw,3rem)] leading-none font-extrabold tracking-tight text-white uppercase">
                Resumo do Pedido
              </h2>
            </div>
            <p className="text-xs text-zinc-400">
              Sem pagamento online · Agendamento direto via WhatsApp
            </p>
          </div>

          <div className="surface-metallic rounded-2xl p-5 sm:p-8">
            <OrderPanelBody
              items={items}
              vehicleNote={vehicleNote}
              onChangeVehicleNote={onChangeVehicleNote}
              onUpdateQuantity={onUpdateQuantity}
              onRemoveItem={onRemoveItem}
              onClearOrder={onClearOrder}
              inputId="order-note-inline"
            />
          </div>
        </div>
      </section>

      {/* Slide-Over Cart Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Resumo do pedido"
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
          onClick={onCloseDrawer}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col border-l border-white/15 bg-[#0B0C10] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-wide text-white uppercase">
                  Resumo do Pedido
                </h3>
                <p className="text-xs text-zinc-400">
                  {WHATSAPP_CONFIG.brandName} · {WHATSAPP_CONFIG.city}
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseDrawer}
                aria-label="Fechar resumo do pedido"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-white/15 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <OrderPanelBody
                items={items}
                vehicleNote={vehicleNote}
                onChangeVehicleNote={onChangeVehicleNote}
                onUpdateQuantity={onUpdateQuantity}
                onRemoveItem={onRemoveItem}
                onClearOrder={onClearOrder}
                onJumpToCatalog={onCloseDrawer}
                inputId="order-note-drawer"
              />
            </div>
          </div>
        </div>
      )}

      {/* Slim Mobile Bottom Sticky Order Bar (60px height, strictly within 15% cap) */}
      {itemCount > 0 && !drawerOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#0A0B0F]/95 px-4 py-2.5 backdrop-blur-md md:hidden">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-zinc-400">
                {itemCount} {itemCount === 1 ? 'serviço' : 'serviços'}
              </p>
              <p className="font-[family-name:var(--font-mono)] text-base font-bold text-white tabular-nums">
                {formattedTotal}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenDrawer}
              className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#D90429] px-4 text-xs font-bold tracking-wider text-white uppercase shadow-[0_0_20px_rgba(217,4,41,0.35)]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Ver Pedido</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
