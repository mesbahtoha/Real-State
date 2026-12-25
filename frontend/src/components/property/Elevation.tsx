import type { Property } from '@/types/property';
import { cn } from '@/lib/utils';

/**
 * Stands in for a missing photo: a front elevation drawn from the listing's own
 * details, with the home's floor lit. Land is drawn as a measured plot.
 */
export function Elevation({ property, className }: { property: Property; className?: string }) {
  const type = `${property.propertyType?.slug ?? ''} ${property.category?.slug ?? ''}`;
  const isLand = /land|plot/.test(type);
  const glassy = /office|commercial/.test(type);
  const floor = property.floorNumber ?? null;
  const total = Math.max(property.totalFloors ?? (/house|villa/.test(type) ? 2 : 6), floor === null ? 1 : floor + 1, 1);

  // Tall buildings are cut to nine drawn levels, keeping the home's own floor in place.
  const levels = Math.min(total, 9);
  const lit = floor === null ? -1 : total <= 9 ? floor : Math.round((floor / (total - 1)) * (levels - 1));
  const h = Math.min(26, 210 / levels);
  const w = levels <= 3 ? 210 : 132;
  const x = 200 - w / 2;
  const ground = 262;
  const bays = levels <= 3 ? 5 : 4;

  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Drawing. No photo has been added yet" className={cn('h-full w-full bg-mist-deep', className)}>
      {/* Wider than the drawing, so the ground reaches the edges of any frame. */}
      <rect x="-800" y={ground} width="2000" height="38" fill="#BFD8CC" />
      {isLand ? (
        <>
          <path d="M88 232 L236 196 L330 226 L178 270 Z" fill="#E3D3A6" stroke="#B4583D" strokeWidth="4" strokeLinejoin="round" />
          <path d="M80 224 L230 187 M340 220 L244 189" stroke="#47615E" strokeWidth="1.5" />
          <path d="M206 236 V182" stroke="#12302E" strokeWidth="3" />
          <rect x="180" y="164" width="52" height="24" rx="2" fill="#F8BD1C" />
        </>
      ) : (
        <>
          <rect x={x - 5} y={ground - levels * h - 7} width={w + 10} height="7" fill="#17695E" />
          {levels > 3 && <rect x={x + 16} y={ground - levels * h - 25} width="20" height="18" rx="2" fill="#12302E" />}
          {Array.from({ length: levels }, (_, i) => {
            const y = ground - (i + 1) * h;
            const mine = i === lit;
            return (
              <g key={i}>
                <rect x={mine ? x - 4 : x} y={y} width={mine ? w + 8 : w} height={h} fill={mine ? '#F8BD1C' : glassy ? '#D5E5E8' : '#FFFFFF'} />
                <rect x={x - 3} y={y + h - 2} width={w + 6} height="2" fill="#9DBDB2" />
                {Array.from({ length: bays }, (_, b) => {
                  const bw = w / bays;
                  return <rect key={b} x={x + b * bw + bw * 0.22} y={y + h * 0.22} width={bw * 0.56} height={h * 0.52} fill={mine ? '#FFF6DA' : '#5D8580'} />;
                })}
              </g>
            );
          })}
        </>
      )}
      <g>
        <rect x="52" y="226" width="4" height="38" fill="#7A6350" />
        <circle cx="54" cy="214" r="22" fill="#D9472B" />
        <circle cx="40" cy="222" r="14" fill="#D9472B" />
        <rect x="350" y="234" width="4" height="30" fill="#7A6350" />
        <circle cx="352" cy="224" r="17" fill="#8A66B8" />
      </g>
    </svg>
  );
}
