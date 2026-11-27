export type ServiceCategoryId =
  | 'todos'
  | 'lavagens'
  | 'combos'
  | 'protecao'
  | 'interna';

export type GlobalVehicleFilter =
  | 'all'
  | 'hatch_sedan'
  | 'suv'
  | 'caminhonete'
  | 'moto';

export type InspectionZoneId =
  | 'exterior'
  | 'farois'
  | 'motor'
  | 'cabine';

export interface VehicleOption {
  id: string;
  label: string;
  vehicleGroup: Exclude<GlobalVehicleFilter, 'all'>;
  priceCents: number;
}

export interface CatalogService {
  id: string;
  name: string;
  category: Exclude<ServiceCategoryId, 'todos'>;
  categoryLabel: string;
  zone: InspectionZoneId;
  requiresVehicleSelection: boolean;
  variants: VehicleOption[];
}

export const WHATSAPP_CONFIG = {
  phoneE164: '5515997387619',
  displayPhone: '(15) 99738-7619',
  baseUrl: 'https://wa.me/5515997387619',
  city: 'Sorocaba, SP',
  brandName: 'GARAGE CLEAN CAR',
} as const;

export const SERVICE_CATEGORIES: ReadonlyArray<{
  id: ServiceCategoryId;
  label: string;
}> = [
  { id: 'todos', label: 'Todos os Serviços' },
  { id: 'lavagens', label: 'Lavagens' },
  { id: 'combos', label: 'Combos Completos' },
  { id: 'protecao', label: 'Proteção & Acabamento' },
  { id: 'interna', label: 'Interna & Motor' },
];

export const VEHICLE_FILTER_OPTIONS: ReadonlyArray<{
  id: GlobalVehicleFilter;
  label: string;
}> = [
  { id: 'all', label: 'Todos os veículos' },
  { id: 'hatch_sedan', label: 'Hatch / Sedan' },
  { id: 'suv', label: 'SUV' },
  { id: 'caminhonete', label: 'Caminhonete' },
  { id: 'moto', label: 'Moto' },
];

export const CATALOG_SERVICES: ReadonlyArray<CatalogService> = [
  {
    id: 'lavagem-tecnica',
    name: 'Lavagem Técnica',
    category: 'lavagens',
    categoryLabel: 'Lavagens',
    zone: 'exterior',
    requiresVehicleSelection: true,
    variants: [
      { id: 'hatch-e-sedan', label: 'Hatch e Sedan', vehicleGroup: 'hatch_sedan', priceCents: 7990 },
      { id: 'suv', label: 'SUV', vehicleGroup: 'suv', priceCents: 9990 },
      { id: 'caminhonete', label: 'Caminhonete', vehicleGroup: 'caminhonete', priceCents: 11990 },
      { id: 'moto', label: 'Moto', vehicleGroup: 'moto', priceCents: 4990 },
    ],
  },
  {
    id: 'lavagem-detalhada-motos',
    name: 'Lavagem Detalhada — Motos',
    category: 'lavagens',
    categoryLabel: 'Lavagens',
    zone: 'exterior',
    requiresVehicleSelection: true,
    variants: [
      { id: 'moto-pequena', label: 'Moto pequena', vehicleGroup: 'moto', priceCents: 14990 },
      { id: 'moto-grande', label: 'Moto grande', vehicleGroup: 'moto', priceCents: 19990 },
    ],
  },
  {
    id: 'lavagem-tecnica-higienizacao-detalhada',
    name: 'Lavagem Técnica + Higienização Detalhada',
    category: 'combos',
    categoryLabel: 'Combos Completos',
    zone: 'cabine',
    requiresVehicleSelection: true,
    variants: [
      { id: 'hatch', label: 'Hatch', vehicleGroup: 'hatch_sedan', priceCents: 12990 },
      { id: 'suv', label: 'SUV', vehicleGroup: 'suv', priceCents: 15990 },
      { id: 'caminhonete', label: 'Caminhonete', vehicleGroup: 'caminhonete', priceCents: 17990 },
    ],
  },
  {
    id: 'lavagem-detalhada-higienizacao-simples',
    name: 'Lavagem Detalhada + Higienização Simples',
    category: 'combos',
    categoryLabel: 'Combos Completos',
    zone: 'exterior',
    requiresVehicleSelection: true,
    variants: [
      { id: 'hatch', label: 'Hatch', vehicleGroup: 'hatch_sedan', priceCents: 12990 },
      { id: 'suv', label: 'SUV', vehicleGroup: 'suv', priceCents: 14990 },
      { id: 'caminhonete', label: 'Caminhonete', vehicleGroup: 'caminhonete', priceCents: 17990 },
    ],
  },
  {
    id: 'lavagem-detalhada-higienizacao-detalhada',
    name: 'Lavagem Detalhada + Higienização Detalhada',
    category: 'combos',
    categoryLabel: 'Combos Completos',
    zone: 'cabine',
    requiresVehicleSelection: true,
    variants: [
      { id: 'hatch', label: 'Hatch', vehicleGroup: 'hatch_sedan', priceCents: 15990 },
      { id: 'suv', label: 'SUV', vehicleGroup: 'suv', priceCents: 17990 },
      { id: 'caminhonete', label: 'Caminhonete', vehicleGroup: 'caminhonete', priceCents: 19990 },
    ],
  },
  {
    id: 'enceramento',
    name: 'Enceramento',
    category: 'protecao',
    categoryLabel: 'Proteção & Acabamento',
    zone: 'exterior',
    requiresVehicleSelection: true,
    variants: [
      { id: 'hatch-sedan', label: 'Hatch/Sedan', vehicleGroup: 'hatch_sedan', priceCents: 3990 },
      { id: 'suv', label: 'SUV', vehicleGroup: 'suv', priceCents: 4990 },
      { id: 'caminhonete', label: 'Caminhonete', vehicleGroup: 'caminhonete', priceCents: 5990 },
      { id: 'moto', label: 'Moto', vehicleGroup: 'moto', priceCents: 1990 },
    ],
  },
  {
    id: 'revitalizacao-plasticos',
    name: 'Revitalização de Plásticos',
    category: 'protecao',
    categoryLabel: 'Proteção & Acabamento',
    zone: 'farois',
    requiresVehicleSelection: true,
    variants: [
      { id: 'hatch-sedan', label: 'Hatch/Sedan', vehicleGroup: 'hatch_sedan', priceCents: 2990 },
      { id: 'suv', label: 'SUV', vehicleGroup: 'suv', priceCents: 3990 },
      { id: 'caminhonete', label: 'Caminhonete', vehicleGroup: 'caminhonete', priceCents: 4990 },
      { id: 'moto', label: 'Moto', vehicleGroup: 'moto', priceCents: 990 },
    ],
  },
  {
    id: 'restauracao-farois',
    name: 'Restauração de Faróis',
    category: 'protecao',
    categoryLabel: 'Proteção & Acabamento',
    zone: 'farois',
    requiresVehicleSelection: false,
    variants: [
      { id: 'unico', label: 'Par de faróis', vehicleGroup: 'hatch_sedan', priceCents: 19990 },
    ],
  },
  {
    id: 'higienizacao-estofados',
    name: 'Higienização de Estofados',
    category: 'interna',
    categoryLabel: 'Interna & Motor',
    zone: 'cabine',
    requiresVehicleSelection: false,
    variants: [
      { id: 'unico', label: 'Interna completa', vehicleGroup: 'hatch_sedan', priceCents: 29990 },
    ],
  },
  {
    id: 'lavagem-motor',
    name: 'Lavagem de Motor',
    category: 'interna',
    categoryLabel: 'Interna & Motor',
    zone: 'motor',
    requiresVehicleSelection: true,
    variants: [
      { id: 'hatch-e-sedan', label: 'Hatch e Sedan', vehicleGroup: 'hatch_sedan', priceCents: 7990 },
      { id: 'suv', label: 'SUV', vehicleGroup: 'suv', priceCents: 9990 },
    ],
  },
];
