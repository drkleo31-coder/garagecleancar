import { useState } from 'react';
import {
  type CatalogService,
  type GlobalVehicleFilter,
  type ServiceCategoryId,
  type VehicleOption,
} from './data/catalog';
import {
  addOrderItem,
  calculateOrderTotals,
  removeOrderItem,
  updateOrderItemQuantity,
  type OrderItem,
} from './utils/order';
import { InteractiveBackdrop } from './components/InteractiveBackdrop';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { StudioStorySection } from './components/StudioStorySection';
import { Automotive3DShowcase } from './components/Automotive3DShowcase';
import { CatalogSection } from './components/CatalogSection';
import { OrderSummarySection } from './components/OrderSummarySection';
import { BookingCtaAndFooter } from './components/BookingCtaAndFooter';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<ServiceCategoryId>('todos');
  const [globalVehicle, setGlobalVehicle] = useState<GlobalVehicleFilter>('all');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [vehicleNote, setVehicleNote] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [highlightedServiceId, setHighlightedServiceId] = useState<string | null>(null);

  const { itemCount } = calculateOrderTotals(orderItems);

  const handleSelectServiceVariant = (serviceId: string, variantId: string) => {
    setSelectedVariants((prev) => ({
      ...prev,
      [serviceId]: variantId,
    }));
  };

  const handleChangeGlobalVehicle = (vehicle: GlobalVehicleFilter) => {
    setGlobalVehicle(vehicle);
    // Clear individual overrides so every service snaps cleanly to the chosen vehicle
    if (vehicle !== 'all') {
      setSelectedVariants({});
    }
  };

  const handleAddToOrder = (service: CatalogService, variant: VehicleOption) => {
    setOrderItems((prev) => addOrderItem(prev, service, variant));
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setOrderItems((prev) => updateOrderItemQuantity(prev, key, delta));
  };

  const handleRemoveItem = (key: string) => {
    setOrderItems((prev) => removeOrderItem(prev, key));
  };

  const handleClearOrder = () => {
    setOrderItems([]);
  };

  const handleJumpToService = (serviceId: string) => {
    setActiveCategory('todos');
    setGlobalVehicle('all');
    setHighlightedServiceId(serviceId);
    window.setTimeout(() => {
      const target = document.getElementById(`service-${serviceId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    window.setTimeout(() => {
      setHighlightedServiceId((current) => (current === serviceId ? null : current));
    }, 2600);
  };

  return (
    <div className="relative min-h-screen bg-[#060608] text-[#F5F7FA]">
      <InteractiveBackdrop />

      <div className="relative z-10">
        <Navbar
          itemCount={itemCount}
          onOpenOrderDrawer={() => setDrawerOpen(true)}
        />

        <main>
          <HeroSection />
          <StudioStorySection />
          <Automotive3DShowcase onJumpToService={handleJumpToService} />
          <CatalogSection
            activeCategory={activeCategory}
            onChangeCategory={setActiveCategory}
            globalVehicle={globalVehicle}
            onChangeGlobalVehicle={handleChangeGlobalVehicle}
            selectedVariants={selectedVariants}
            onSelectServiceVariant={handleSelectServiceVariant}
            highlightedServiceId={highlightedServiceId}
            orderItems={orderItems}
            onAddToOrder={handleAddToOrder}
          />
          <OrderSummarySection
            items={orderItems}
            vehicleNote={vehicleNote}
            onChangeVehicleNote={setVehicleNote}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onClearOrder={handleClearOrder}
            drawerOpen={drawerOpen}
            onCloseDrawer={() => setDrawerOpen(false)}
            onOpenDrawer={() => setDrawerOpen(true)}
          />
          <BookingCtaAndFooter
            orderItems={orderItems}
            vehicleNote={vehicleNote}
          />
        </main>
      </div>
    </div>
  );
}
