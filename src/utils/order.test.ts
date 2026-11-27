import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG_SERVICES, WHATSAPP_CONFIG } from '../data/catalog';
import {
  addOrderItem,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  calculateOrderTotals,
  filterCatalogServices,
  formatBRL,
  removeOrderItem,
  resolveSelectedVariant,
  updateOrderItemQuantity,
} from './order';
import { createStudioMesh3D, projectPoint3D, rotatePoint3D } from './geometry3d';

test('catalog strictly excludes Polimento and contains 10 grouped services with zero duplicate variants', () => {
  assert.equal(CATALOG_SERVICES.length, 10);
  const hasPolimento = CATALOG_SERVICES.some((s) =>
    s.name.toLowerCase().includes('polimento'),
  );
  assert.equal(hasPolimento, false);

  for (const service of CATALOG_SERVICES) {
    const ids = new Set(service.variants.map((v) => v.id));
    assert.equal(
      ids.size,
      service.variants.length,
      `Duplicate variant detected in ${service.id}`,
    );
  }
});

test('all exact prices from reference images match catalog cents', () => {
  const byId = new Map(CATALOG_SERVICES.map((s) => [s.id, s]));

  const enceramento = byId.get('enceramento')!;
  assert.deepEqual(
    enceramento.variants.map((v) => [v.label, v.priceCents]),
    [
      ['Hatch/Sedan', 3990],
      ['SUV', 4990],
      ['Caminhonete', 5990],
      ['Moto', 1990],
    ],
  );

  const lavagemTecnica = byId.get('lavagem-tecnica')!;
  assert.equal(lavagemTecnica.variants.filter((v) => v.label === 'Caminhonete').length, 1);
  assert.equal(
    lavagemTecnica.variants.find((v) => v.label === 'Caminhonete')?.priceCents,
    11990,
  );

  assert.equal(byId.get('higienizacao-estofados')!.variants[0].priceCents, 29990);
  assert.equal(byId.get('restauracao-farois')!.variants[0].priceCents, 19990);
});

test('order add, increment, remove, and cent-exact BRL total calculations work', () => {
  const enceramento = CATALOG_SERVICES.find((s) => s.id === 'enceramento')!;
  const farois = CATALOG_SERVICES.find((s) => s.id === 'restauracao-farois')!;
  const suvVariant = enceramento.variants.find((v) => v.id === 'suv')!;

  let items = addOrderItem([], enceramento, suvVariant);
  items = addOrderItem(items, farois, farois.variants[0]);

  let totals = calculateOrderTotals(items);
  assert.equal(totals.itemCount, 2);
  assert.equal(totals.totalCents, 4990 + 19990); // 24980 = R$ 249,80
  assert.equal(formatBRL(totals.totalCents), totals.formattedTotal);
  assert.ok(totals.formattedTotal.includes('249,80'));

  // Increment enceramento SUV
  items = updateOrderItemQuantity(items, items[0].key, 1);
  totals = calculateOrderTotals(items);
  assert.equal(totals.itemCount, 3);
  assert.equal(totals.totalCents, 4990 * 2 + 19990);

  // Remove farois
  items = removeOrderItem(items, items[1].key);
  totals = calculateOrderTotals(items);
  assert.equal(totals.itemCount, 2);
  assert.equal(totals.totalCents, 9980);
});

test('global vehicle filter resolves matching variants and filters incompatible services', () => {
  const motoServices = filterCatalogServices(CATALOG_SERVICES, 'todos', 'moto');
  assert.equal(
    motoServices.some((s) => s.id === 'lavagem-motor'),
    false,
  );
  assert.equal(
    motoServices.some((s) => s.id === 'lavagem-detalhada-motos'),
    true,
  );

  const plasticos = CATALOG_SERVICES.find((s) => s.id === 'revitalizacao-plasticos')!;
  const resolved = resolveSelectedVariant(plasticos, undefined, 'caminhonete');
  assert.equal(resolved.label, 'Caminhonete');
  assert.equal(resolved.priceCents, 4990);
});

test('WhatsApp message and URL include services, vehicles, total, and Sorocaba target', () => {
  const lavagem = CATALOG_SERVICES.find((s) => s.id === 'lavagem-tecnica')!;
  const caminhonete = lavagem.variants.find((v) => v.id === 'caminhonete')!;
  const items = addOrderItem([], lavagem, caminhonete);

  const msg = buildWhatsAppMessage(items, 'Hilux Preta');
  assert.ok(msg.includes('Lavagem Técnica (Caminhonete)'));
  assert.ok(msg.includes('119,90'));
  assert.ok(msg.includes('Hilux Preta'));
  assert.ok(msg.includes('Sorocaba, SP'));

  const url = buildWhatsAppUrl(items, 'Hilux Preta');
  assert.ok(url.startsWith(`${WHATSAPP_CONFIG.baseUrl}?text=`));
});

test('3D studio mesh projection outputs finite coordinates', () => {
  const mesh = createStudioMesh3D();
  assert.ok(mesh.vertices.length > 40);
  assert.ok(mesh.edges.length > 40);

  const rotated = rotatePoint3D(mesh.vertices[0], 0.5, 0.25);
  const projected = projectPoint3D(rotated, 800, 500);
  assert.ok(Number.isFinite(projected.x));
  assert.ok(Number.isFinite(projected.y));
  assert.ok(projected.scale > 0);
});
