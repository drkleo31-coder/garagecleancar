import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { ArrowUpRight, Move3d, RotateCcw } from 'lucide-react';
import { CATALOG_SERVICES, type InspectionZoneId } from '../data/catalog';
import {
  ZONE_PRESETS,
  createStudioMesh3D,
  projectPoint3D,
  rotatePoint3D,
} from '../utils/geometry3d';
import { formatBRL } from '../utils/order';

interface Automotive3DShowcaseProps {
  onJumpToService: (serviceId: string) => void;
}

export function Automotive3DShowcase({ onJumpToService }: Automotive3DShowcaseProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeZone, setActiveZone] = useState<InspectionZoneId>('exterior');
  const [isDragging, setIsDragging] = useState(false);

  const mesh = useMemo(() => createStudioMesh3D(), []);

  // Mutable 3D camera state stored in ref so animation never tears down canvas
  const cameraRef = useRef({
    yaw: ZONE_PRESETS[0].yaw,
    pitch: ZONE_PRESETS[0].pitch,
    targetYaw: ZONE_PRESETS[0].yaw,
    targetPitch: ZONE_PRESETS[0].pitch,
    dragging: false,
    lastX: 0,
    lastY: 0,
    autoSpin: true,
    activeZone: 'exterior' as InspectionZoneId,
  });

  useEffect(() => {
    const preset = ZONE_PRESETS.find((z) => z.id === activeZone) ?? ZONE_PRESETS[0];
    cameraRef.current.activeZone = activeZone;
    cameraRef.current.targetYaw = preset.yaw;
    cameraRef.current.targetPitch = preset.pitch;
    cameraRef.current.autoSpin = false;
  }, [activeZone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let timerId = 0;
    let width = canvas.clientWidth || 640;
    let height = canvas.clientHeight || 420;
    let isInView = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(280, rect.width);
      height = Math.max(260, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const scheduleNext = () => {
      if (prefersReducedMotion || !isInView) return;
      const delay = cameraRef.current.dragging ? 16 : 36;
      timerId = window.setTimeout(() => {
        animId = window.requestAnimationFrame(drawFrame);
      }, delay);
    };

    const drawFrame = (now: number) => {
      const cam = cameraRef.current;

      if (!cam.dragging) {
        if (cam.autoSpin && !prefersReducedMotion) {
          cam.targetYaw += 0.008;
        }
        cam.yaw += (cam.targetYaw - cam.yaw) * (prefersReducedMotion ? 1 : 0.14);
        cam.pitch += (cam.targetPitch - cam.pitch) * (prefersReducedMotion ? 1 : 0.14);
      }

      ctx.clearRect(0, 0, width, height);

      // Studio radial floor glow
      const floorGlow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.62,
        16,
        width * 0.5,
        height * 0.62,
        width * 0.48,
      );
      floorGlow.addColorStop(0, 'rgba(217, 4, 41, 0.24)');
      floorGlow.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
      floorGlow.addColorStop(1, 'rgba(6, 6, 8, 0)');
      ctx.fillStyle = floorGlow;
      ctx.fillRect(0, 0, width, height);

      const fov = Math.min(width, height) * 1.18;
      const camDist = 3.75;

      // Subtle 3D studio floor grid underneath wheels (y = 0.72)
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
      for (let g = -2; g <= 2; g += 1) {
        const a1 = projectPoint3D(rotatePoint3D({ x: g * 0.75, y: 0.72, z: -2.4 }, cam.yaw, cam.pitch), width, height, fov, camDist);
        const a2 = projectPoint3D(rotatePoint3D({ x: g * 0.75, y: 0.72, z: 2.4 }, cam.yaw, cam.pitch), width, height, fov, camDist);
        ctx.beginPath();
        ctx.moveTo(a1.x, a1.y);
        ctx.lineTo(a2.x, a2.y);
        ctx.stroke();

        const b1 = projectPoint3D(rotatePoint3D({ x: -1.8, y: 0.72, z: g * 1.1 }, cam.yaw, cam.pitch), width, height, fov, camDist);
        const b2 = projectPoint3D(rotatePoint3D({ x: 1.8, y: 0.72, z: g * 1.1 }, cam.yaw, cam.pitch), width, height, fov, camDist);
        ctx.beginPath();
        ctx.moveTo(b1.x, b1.y);
        ctx.lineTo(b2.x, b2.y);
        ctx.stroke();
      }

      const projected = mesh.vertices.map((v) => {
        const r = rotatePoint3D(v, cam.yaw, cam.pitch);
        return projectPoint3D(r, width, height, fov, camDist);
      });

      // Depth-sort edges back-to-front
      const sortedEdges = mesh.edges
        .map((edge) => {
          const p1 = projected[edge.from];
          const p2 = projected[edge.to];
          return {
            edge,
            p1,
            p2,
            avgZ: (p1.z + p2.z) * 0.5,
          };
        })
        .sort((a, b) => b.avgZ - a.avgZ);

      const pulse = prefersReducedMotion ? 0.9 : 0.8 + Math.sin(now * 0.005) * 0.2;

      for (const { edge, p1, p2, avgZ } of sortedEdges) {
        const depthAlpha = Math.max(0.38, Math.min(1, 1.05 - (avgZ + 2.0) * 0.14));
        const isZoneMatch = edge.zone === cam.activeZone;

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);

        if (edge.group === 'hex') {
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.42 * depthAlpha})`;
          ctx.lineWidth = 1.6;
        } else if (isZoneMatch) {
          ctx.strokeStyle = `rgba(255, 42, 68, ${Math.min(1, 0.98 * pulse)})`;
          ctx.lineWidth = 3.0;
        } else if (edge.group === 'accent') {
          ctx.strokeStyle = `rgba(239, 35, 60, ${0.78 * depthAlpha})`;
          ctx.lineWidth = 2.0;
        } else if (edge.group === 'wheel') {
          ctx.strokeStyle = `rgba(243, 244, 246, ${0.88 * depthAlpha})`;
          ctx.lineWidth = 1.9;
        } else {
          ctx.strokeStyle = `rgba(229, 231, 235, ${0.68 * depthAlpha})`;
          ctx.lineWidth = 1.65;
        }
        ctx.stroke();
      }

      // Draw glowing anchor beacon on selected zone
      const anchor = mesh.zoneAnchors[cam.activeZone];
      const anchorRot = rotatePoint3D(anchor, cam.yaw, cam.pitch);
      const anchorProj = projectPoint3D(anchorRot, width, height, fov, camDist);

      const beaconRadius = prefersReducedMotion ? 16 : 14 + Math.sin(now * 0.006) * 4;
      const beaconGrad = ctx.createRadialGradient(
        anchorProj.x,
        anchorProj.y,
        2,
        anchorProj.x,
        anchorProj.y,
        beaconRadius * 2.2,
      );
      beaconGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      beaconGrad.addColorStop(0.28, 'rgba(239, 35, 60, 0.95)');
      beaconGrad.addColorStop(1, 'rgba(239, 35, 60, 0)');
      ctx.fillStyle = beaconGrad;
      ctx.beginPath();
      ctx.arc(anchorProj.x, anchorProj.y, beaconRadius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      scheduleNext();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInView = entry ? entry.isIntersecting : true;
        if (isInView && !prefersReducedMotion) {
          window.clearTimeout(timerId);
          window.cancelAnimationFrame(animId);
          animId = window.requestAnimationFrame(drawFrame);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(canvas);

    window.addEventListener('resize', resize);
    if (prefersReducedMotion) {
      drawFrame(0);
    } else {
      animId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      observer.disconnect();
      window.clearTimeout(timerId);
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [mesh, prefersReducedMotion, activeZone]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    cameraRef.current.dragging = true;
    cameraRef.current.autoSpin = false;
    cameraRef.current.lastX = e.clientX;
    cameraRef.current.lastY = e.clientY;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!cameraRef.current.dragging) return;
    const dx = e.clientX - cameraRef.current.lastX;
    const dy = e.clientY - cameraRef.current.lastY;
    cameraRef.current.lastX = e.clientX;
    cameraRef.current.lastY = e.clientY;

    cameraRef.current.yaw += dx * 0.009;
    cameraRef.current.targetYaw = cameraRef.current.yaw;
    cameraRef.current.pitch = Math.max(
      -0.25,
      Math.min(0.75, cameraRef.current.pitch + dy * 0.006),
    );
    cameraRef.current.targetPitch = cameraRef.current.pitch;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    cameraRef.current.dragging = false;
    setIsDragging(false);
  };

  const handleResetCamera = () => {
    const preset = ZONE_PRESETS.find((z) => z.id === activeZone) ?? ZONE_PRESETS[0];
    cameraRef.current.targetYaw = preset.yaw;
    cameraRef.current.targetPitch = preset.pitch;
    cameraRef.current.autoSpin = true;
  };

  const activePreset = ZONE_PRESETS.find((z) => z.id === activeZone) ?? ZONE_PRESETS[0];
  const linkedServices = CATALOG_SERVICES.filter((s) =>
    activePreset.serviceIds.includes(s.id),
  );

  return (
    <section
      id="experiencia-3d"
      className="relative border-b border-white/10 bg-[#08090C]/65 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-widest text-[#EF233C] uppercase">
              Experiência Interativa 3D
            </p>
            <h2 className="mt-2 max-w-2xl text-balance font-[family-name:var(--font-display)] text-[clamp(2rem,3.8vw,3.25rem)] leading-[1.04] font-extrabold tracking-tight text-white uppercase">
              Inspecione cada zona de tratamento no estúdio.
            </h2>
          </div>

          <button
            type="button"
            onClick={handleResetCamera}
            className="inline-flex min-h-[40px] w-fit shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold tracking-wide text-zinc-200 uppercase transition-colors hover:border-white/30 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF233C]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Girar modelo 3D</span>
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* 3D Interactive Canvas Stage */}
          <div className="surface-metallic relative flex min-h-[340px] flex-col overflow-hidden rounded-2xl lg:col-span-7 lg:min-h-[440px]">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs text-zinc-400">
              <span className="flex items-center gap-2 font-medium text-zinc-200">
                <Move3d className="h-4 w-4 text-[#EF233C]" aria-hidden="true" />
                <span>Arraste para rotacionar em 3D</span>
              </span>
              <span className="font-[family-name:var(--font-mono)] text-zinc-400">
                {activePreset.label}
              </span>
            </div>

            <div className="relative flex-1">
              <canvas
                ref={canvasRef}
                data-testid="automotive-3d-canvas"
                aria-label={`Modelo automotivo 3D interativo focado em ${activePreset.label}. Arraste para girar.`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={`h-full min-h-[290px] w-full touch-none select-none ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              />
            </div>

            {/* Bottom Zone Selector Bar */}
            <div
              role="tablist"
              aria-label="Áreas do veículo para inspeção 3D"
              className="grid grid-cols-2 gap-2 border-t border-white/10 bg-black/40 p-3 sm:grid-cols-4"
            >
              {ZONE_PRESETS.map((zone) => {
                const selected = zone.id === activeZone;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveZone(zone.id)}
                    className={`min-h-[44px] cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      selected
                        ? 'bg-[#D90429] text-white shadow-[0_0_20px_rgba(217,4,41,0.35)]'
                        : 'bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {zone.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Zone Detail + Direct Service Links */}
          <div className="surface-metallic flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold tracking-widest text-[#EF233C] uppercase">
                Área Selecionada
              </p>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-wide text-white uppercase">
                {activePreset.label}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {activePreset.subtitle}
              </p>

              <div className="mt-6 space-y-3">
                <p className="text-xs font-medium tracking-wider text-zinc-400 uppercase">
                  Serviços indicados para esta área
                </p>
                {linkedServices.map((service) => {
                  const minPrice = Math.min(
                    ...service.variants.map((v) => v.priceCents),
                  );
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => onJumpToService(service.id)}
                      className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-left transition-all duration-200 hover:border-[#EF233C]/60 hover:bg-[#190B0E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF233C]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">
                          {service.name}
                        </div>
                        <div className="mt-0.5 text-xs text-zinc-400">
                          {service.requiresVehicleSelection
                            ? `A partir de ${formatBRL(minPrice)}`
                            : formatBRL(minPrice)}
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#EF233C]">
                        <span>Selecionar</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 border-t border-white/10 pt-4 text-xs text-zinc-400">
              Clique em um serviço acima para ir direto ao catálogo inteligente e
              escolher o tipo de veículo.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
