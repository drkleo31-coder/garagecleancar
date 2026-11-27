import {
  CATALOG_SERVICES,
  WHATSAPP_CONFIG,
  type CatalogService,
  type GlobalVehicleFilter,
  type ServiceCategoryId,
  type VehicleOption,
} from '../data/catalog';

export interface OrderItem {
  key: string;
  serviceId: string;
  serviceName: string;
  variantId: string;
  vehicleLabel: string | null;
  unitPriceCents: number;
  quantity: number;
}

export interface OrderTotals {
  itemCount: number;
  totalCents: number;
  formattedTotal: string;
}

export function formatBRL(cents: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100);
}

export function createOrderKey(serviceId: string, variantId: string): string {
  return `${serviceId}::${variantId}`;
}

export function addOrderItem(
  items: ReadonlyArray<OrderItem>,
  service: CatalogService,
  variant: VehicleOption,
): OrderItem[] {
  const key = createOrderKey(service.id, variant.id);
  const existing = items.find((item) => item.key === key);

  if (existing) {
    return items.map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
    );
  }

  return [
    ...items,
    {
      key,
      serviceId: service.id,
      serviceName: service.name,
      variantId: variant.id,
      vehicleLabel: service.requiresVehicleSelection ? variant.label : null,
      unitPriceCents: variant.priceCents,
      quantity: 1,
    },
  ];
}

export function updateOrderItemQuantity(
  items: ReadonlyArray<OrderItem>,
  key: string,
  delta: number,
): OrderItem[] {
  return items
    .map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + delta } : item,
    )
    .filter((item) => item.quantity > 0);
}

export function removeOrderItem(
  items: ReadonlyArray<OrderItem>,
  key: string,
): OrderItem[] {
  return items.filter((item) => item.key !== key);
}

export function calculateOrderTotals(items: ReadonlyArray<OrderItem>): OrderTotals {
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalCents = items.reduce(
    (acc, item) => acc + item.unitPriceCents * item.quantity,
    0,
  );

  return {
    itemCount,
    totalCents,
    formattedTotal: formatBRL(totalCents),
  };
}

export function serviceMatchesVehicleFilter(
  service: CatalogService,
  vehicleFilter: GlobalVehicleFilter,
): boolean {
  if (vehicleFilter === 'all') {
    return true;
  }
  if (!service.requiresVehicleSelection) {
    return true;
  }
  return service.variants.some((v) => v.vehicleGroup === vehicleFilter);
}

export function filterCatalogServices(
  services: ReadonlyArray<CatalogService>,
  category: ServiceCategoryId,
  vehicleFilter: GlobalVehicleFilter,
): CatalogService[] {
  return services.filter((service) => {
    const categoryOk = category === 'todos' || service.category === category;
    const vehicleOk = serviceMatchesVehicleFilter(service, vehicleFilter);
    return categoryOk && vehicleOk;
  });
}

export function resolveSelectedVariant(
  service: CatalogService,
  explicitVariantId: string | undefined,
  globalVehicle: GlobalVehicleFilter,
): VehicleOption {
  if (explicitVariantId) {
    const found = service.variants.find((v) => v.id === explicitVariantId);
    if (found) {
      return found;
    }
  }
  if (globalVehicle !== 'all' && service.requiresVehicleSelection) {
    const matched = service.variants.find((v) => v.vehicleGroup === globalVehicle);
    if (matched) {
      return matched;
    }
  }
  return service.variants[0];
}

export function buildWhatsAppMessage(
  items: ReadonlyArray<OrderItem>,
  vehicleNotes?: string,
): string {
  if (items.length === 0) {
    return [
      `Olá, ${WHATSAPP_CONFIG.brandName}!`,
      `Gostaria de agendar um atendimento em ${WHATSAPP_CONFIG.city}.`,
    ].join('\n');
  }

  const { formattedTotal } = calculateOrderTotals(items);
  const lines: string[] = [
    `Olá, ${WHATSAPP_CONFIG.brandName}! Gostaria de agendar os seguintes serviços:`,
    '',
  ];

  items.forEach((item, index) => {
    const qtyPrefix = item.quantity > 1 ? `${item.quantity}x ` : '';
    const vehiclePart = item.vehicleLabel ? ` (${item.vehicleLabel})` : '';
    const lineTotal = formatBRL(item.unitPriceCents * item.quantity);
    lines.push(`${index + 1}. ${qtyPrefix}${item.serviceName}${vehiclePart} — ${lineTotal}`);
  });

  lines.push('');
  lines.push(`Valor total estimado: ${formattedTotal}`);

  const trimmedNote = vehicleNotes?.trim();
  if (trimmedNote) {
    lines.push(`Modelo / Observação: ${trimmedNote}`);
  }

  lines.push('');
  lines.push(`Local: ${WHATSAPP_CONFIG.city}`);
  lines.push('Aguardo confirmação de disponibilidade para agendamento.');

  return lines.join('\n');
}

export function buildWhatsAppUrl(
  items: ReadonlyArray<OrderItem>,
  vehicleNotes?: string,
): string {
  const message = buildWhatsAppMessage(items, vehicleNotes);
  return `${WHATSAPP_CONFIG.baseUrl}?text=${encodeURIComponent(message)}`;
}

export function getServiceById(id: string): CatalogService | undefined {
  return CATALOG_SERVICES.find((service) => service.id === id);
}
