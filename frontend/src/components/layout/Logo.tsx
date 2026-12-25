import { SmartImage } from '@/components/ui/SmartImage';

export function Logo({ name, logoUrl }: { name: string; logoUrl?: string | null }) {
  return (
    <span className="flex items-center gap-2.5">
      {logoUrl ? (
        <SmartImage src={logoUrl} alt="" width={36} height={36} className="h-9 w-9 object-contain" />
      ) : (
        <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
          <path d="M5 27V12l8-5v20Z" fill="#17695E" />
          <path d="M13 27V4l14 7v16Z" fill="currentColor" />
          <path d="M17 12h6v4h-6z" fill="#F8BD1C" />
        </svg>
      )}
      <span className="display text-xl leading-none">{name}</span>
    </span>
  );
}
