import { Check, Plus } from 'lucide-react';
import {
  CATALOG_SERVICES,
  SERVICE_CATEGORIES,
  VEHICLE_FILTER_OPTIONS,
  type CatalogService,
  type GlobalVehicleFilter,
  type ServiceCategoryId,
  type VehicleOption,
} from '../data/catalog';
import {
  createOrderKey,
  filterCatalogServices,
  formatBRL,
  resolveSelectedVariant,
  type OrderItem,
} from '../utils/order';

interface CatalogSectionProps {
  activeCategory: ServiceCategoryId;
  onChangeCategory: (category: ServiceCategoryId) => void;
  globalVehicle: GlobalVehicleFilter;
  onChangeGlobalVehicle: (vehicle: GlobalVehicleFilter) => void;
  selectedVariants: Record<string, string>;
  onSelectServiceVariant: (serviceId: string, variantId: string) => void;
  highlightedServiceId: string | null;
  orderItems: ReadonlyArray<OrderItem>;
  onAddToOrder: (service: CatalogService, variant: VehicleOption) => void;
}

export function CatalogSection({
  activeCategory,
  onChangeCategory,
  globalVehicle,
  onChangeGlobalVehicle,
  selectedVariants,
  onSelectServiceVariant,
  highlightedServiceId,
  orderItems,
  onAddToOrder,
}: CatalogSectionProps) {
  const visibleServices = filterCatalogServices(
    CATALOG_SERVICES,
    activeCategory,
    globalVehicle,
  );

  return (
    <section
      id="catalogo"
      className="relative border-b border-white/10 bg-transparent py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[#EF233C] uppercase">
              Catálogo Inteligente
            </p>
            <h2 className="mt-2 max-w-2xl text-balance font-[family-name:var(--font-display)] text-[clamp(2.1rem,4vw,3.5rem)] leading-[1.02] font-extrabold tracking-tight text-white uppercase">
              Escolha o serviço e o tipo de veículo.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-300">
            Os serviços estão agrupados de forma simples. Selecione o porte do
            seu veículo para ver o valor exato na hora e montar seu pedido.
          </p>
        </div>

        {/* Filter Controls: Global Vehicle + Category Tabs */}
        <div className="mt-8 space-y-4 rounded-2xl border border-white/10 bg-[#0D0E12] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              Filtrar por veículo
            </span>
            <div
              role="group"
              aria-label="Selecionar tipo de veículo"
              className="flex flex-wrap gap-2"
            >
              {VEHICLE_FILTER_OPTIONS.map((veh) => {
                const active = globalVehicle === veh.id;
                return (
                  <button
                    key={veh.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeGlobalVehicle(veh.id)}
                    className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF233C] ${
                      active
                        ? 'bg-white text-black shadow-sm'
                        : 'border border-white/10 bg-white/5 text-zinc-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {veh.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-white/10" />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              Categoria
            </span>
            <div
              role="tablist"
              aria-label="Categorias de serviços"
              className="flex flex-wrap gap-2"
            >
              {SERVICE_CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeCategory(cat.id)}
                    className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      active
                        ? 'bg-[#D90429] text-white shadow-[0_0_16px_rgba(217,4,41,0.35)]'
                        : 'border border-white/10 bg-white/5 text-zinc-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Service Cards Grid */}
        {visibleServices.length === 0 ? (
          <div className="surface-metallic mt-8 rounded-2xl p-8 text-center">
            <p className="text-base font-medium text-zinc-200">
              Nenhum serviço encontrado para esta combinação de categoria e veículo.
            </p>
            <button
              type="button"
              onClick={() => {
                onChangeCategory('todos');
                onChangeGlobalVehicle('all');
              }}
              className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center rounded-lg bg-[#D90429] px-5 py-2.5 text-xs font-bold tracking-wide text-white uppercase hover:bg-[#EF233C]"
            >
              Mostrar todos os serviços
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleServices.map((service) => {
              const activeVariant = resolveSelectedVariant(
                service,
                selectedVariants[service.id],
                globalVehicle,
              );
              const orderKey = createOrderKey(service.id, activeVariant.id);
              const existingInOrder = orderItems.find((item) => item.key === orderKey);
              const isHighlighted = highlightedServiceId === service.id;

              return (
                <article
                  key={service.id}
                  id={`service-${service.id}`}
                  data-testid={`service-card-${service.id}`}
                  className={`flex flex-col justify-between rounded-2xl p-6 transition-all duration-200 ${
                    isHighlighted
                      ? 'surface-metallic-active ring-2 ring-[#EF233C]'
                      : 'surface-metallic hover:border-white/25'
                  }`}
                >
                  <div>
                    {/* Quiet unboxed category kicker */}
                    <div className="text-xs font-medium tracking-wide text-zinc-400">
                      <span>{service.categoryLabel}</span>
                      <span className="mx-2 text-zinc-600" aria-hidden="true">
                        ·
                      </span>
                      <span>
                        {service.requiresVehicleSelection
                          ? `${service.variants.length} opções de veículo`
                          : 'Valor único'}
                      </span>
                    </div>

                    <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold tracking-wide text-white uppercase">
                      {service.name}
                    </h3>

                    {/* Vehicle Selector inside Card */}
                    <div className="mt-5">
                      <p className="mb-2 text-xs font-medium text-zinc-400">
                        {service.requiresVehicleSelection
                          ? 'Selecione o veículo:'
                          : 'Abrangência:'}
                      </p>

                      {service.requiresVehicleSelection ? (
                        <div
                          role="group"
                          aria-label={`Tipo de veículo para ${service.name}`}
                          className="grid grid-cols-2 gap-2"
                        >
                          {service.variants.map((variant) => {
                            const isSelected = variant.id === activeVariant.id;
                            return (
                              <button
                                key={variant.id}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() =>
                                  onSelectServiceVariant(service.id, variant.id)
                                }
                                className={`min-h-[40px] cursor-pointer truncate rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF233C] ${
                                  isSelected
                                    ? 'border-[#EF233C] bg-[#D90429]/20 text-white'
                                    : 'border-white/10 bg-black/35 text-zinc-300 hover:border-white/25 hover:text-white'
                                }`}
                              >
                                {variant.label}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="rounded-lg border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs font-medium text-zinc-300">
                          {activeVariant.label}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Price & Add to Order Footer */}
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-xs font-medium tracking-wider text-zinc-400 uppercase">
                        Valor
                      </span>
                      <span
                        data-testid={`price-${service.id}`}
                        className="font-[family-name:var(--font-mono)] text-2xl font-bold tracking-tight text-white tabular-nums"
                      >
                        {formatBRL(activeVariant.priceCents)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToOrder(service, activeVariant)}
                      aria-label={
                        service.requiresVehicleSelection
                          ? `Adicionar ${service.name} para ${activeVariant.label} ao pedido`
                          : `Adicionar ${service.name} ao pedido`
                      }
                      className={`mt-4 flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-xs font-bold tracking-wider uppercase transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                        existingInOrder
                          ? 'border border-[#EF233C]/60 bg-[#D90429]/25 text-white hover:bg-[#D90429]'
                          : 'bg-[#D90429] text-white shadow-[0_6px_22px_rgba(217,4,41,0.28)] hover:bg-[#EF233C]'
                      }`}
                    >
                      {existingInOrder ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>
                            No pedido ({existingInOrder.quantity}) · Adicionar +1
                          </span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>Adicionar ao pedido</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
