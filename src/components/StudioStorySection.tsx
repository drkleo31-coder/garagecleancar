import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { WHATSAPP_CONFIG } from '../data/catalog';

interface TiltCardProps {
  indexLabel: string;
  title: string;
  description: string;
  highlight: string;
}

function MetallicTiltCard({ indexLabel, title, description, highlight }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 8,
      ry: (px - 0.5) * 10,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }
      }
      className="surface-metallic group relative flex flex-col justify-between overflow-hidden rounded-xl p-6 transition-transform duration-200 ease-out sm:p-7"
    >
      {/* Dynamic chrome/red specular sheen on hover */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(239, 35, 60, 0.16), transparent 60%)`,
        }}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
      />

      <div className="relative z-10">
        <span className="font-[family-name:var(--font-mono)] text-xs font-semibold tracking-widest text-[#EF233C]">
          {indexLabel}
        </span>
        <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-wide text-white uppercase">
          {title}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-zinc-300">
          {description}
        </p>
      </div>

      <div className="relative z-10 mt-6 border-t border-white/10 pt-4 text-xs font-medium tracking-wide text-zinc-400">
        {highlight}
      </div>
    </div>
  );
}

export function StudioStorySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const marqueeLeftX = useTransform(scrollYProgress, [0, 1], ['4%', '-18%']);
  const marqueeRightX = useTransform(scrollYProgress, [0, 1], ['-14%', '6%']);

  return (
    <section
      id="estudio"
      ref={sectionRef}
      className="bg-hex-pattern relative overflow-hidden border-b border-white/10 py-16 sm:py-24"
    >
      {/* Scroll-driven Kinetic Chrome Typography */}
      <div aria-hidden="true" className="pointer-events-none mb-12 select-none space-y-2 overflow-hidden sm:mb-16">
        <motion.div
          style={prefersReducedMotion ? undefined : { x: marqueeLeftX }}
          className="flex whitespace-nowrap font-[family-name:var(--font-display)] text-[clamp(2.75rem,6.5vw,5.5rem)] leading-none font-extrabold tracking-tight uppercase"
        >
          <span className="text-chrome mr-8">GARAGE CLEAN CAR</span>
          <span className="text-[#EF233C] mr-8">·</span>
          <span className="text-zinc-700 mr-8">ESTÉTICA AUTOMOTIVA</span>
          <span className="text-[#EF233C] mr-8">·</span>
          <span className="text-chrome mr-8">SOROCABA SP</span>
        </motion.div>

        <motion.div
          style={prefersReducedMotion ? undefined : { x: marqueeRightX }}
          className="flex whitespace-nowrap font-[family-name:var(--font-display)] text-[clamp(2.25rem,5vw,4.25rem)] leading-none font-bold tracking-tight uppercase"
        >
          <span className="text-zinc-800 mr-8">LAVAGEM TÉCNICA</span>
          <span className="text-[#D90429]/60 mr-8">·</span>
          <span className="text-zinc-500 mr-8">HIGIENIZAÇÃO DETALHADA</span>
          <span className="text-[#D90429]/60 mr-8">·</span>
          <span className="text-zinc-800 mr-8">PROTEÇÃO &amp; BRILHO</span>
        </motion.div>
      </div>

      {/* Studio Presentation Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-widest text-[#EF233C] uppercase">
              Apresentação · {WHATSAPP_CONFIG.city}
            </p>
            <h2 className="mt-3 max-w-2xl text-balance font-[family-name:var(--font-display)] text-[clamp(2.1rem,4vw,3.5rem)] leading-[1.02] font-extrabold tracking-tight text-white uppercase">
              Cuidado técnico para quem exige padrão de estúdio em cada detalhe.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
              Na Garage Clean Car, cada veículo recebe atenção específica de
              acordo com sua categoria — de motos pequenas e grandes a hatches,
              sedans, SUVs e caminhonetes — com valores transparentes e seleção
              direta antes mesmo de agendar.
            </p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <MetallicTiltCard
            indexLabel="01."
            title="Lavagem Técnica e Detalhada"
            description="Processos dedicados para remoção segura de sujeira, preservação da pintura e acabamento minucioso em carros e motos."
            highlight="Hatch / Sedan · SUV · Caminhonete · Moto"
          />
          <MetallicTiltCard
            indexLabel="02."
            title="Higienização e Motor"
            description="Higienização simples ou detalhada da cabine, higienização completa de estofados e limpeza técnica do cofre do motor."
            highlight="Interna completa · Combos sob medida"
          />
          <MetallicTiltCard
            indexLabel="03."
            title="Proteção e Revitalização"
            description="Enceramento para realce de brilho, revitalização de plásticos externos e restauração de faróis para recuperar nitidez."
            highlight="Faróis · Plásticos · Enceramento"
          />
        </div>
      </div>
    </section>
  );
}
