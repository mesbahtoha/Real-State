import Image, { type ImageProps } from 'next/image';

/**
 * Cloudinary photos are resized by Next.js. Admins may also paste an address from any other
 * site; those are shown as they are, so the optimiser never fetches unknown hosts.
 */
export function SmartImage({ src, alt, ...rest }: Omit<ImageProps, 'src'> & { src: string }) {
  const optimised = src.startsWith('https://res.cloudinary.com/') || src.startsWith('/');
  return <Image src={src} alt={alt} unoptimized={!optimised} {...rest} />;
}
