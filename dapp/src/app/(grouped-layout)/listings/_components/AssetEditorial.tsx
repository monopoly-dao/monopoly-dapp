import Image from 'next/image';

type Props = {
  className?: string;
  priority?: boolean;
};

export default function AssetEditorial({
  className = '',
  priority = false,
}: Props) {
  return (
    <div className={`relative overflow-hidden bg-navy ${className}`}>
      <Image
        src='/images/asset-editorial.webp'
        alt='Illustrative silver bullion bar'
        width={1536}
        height={1024}
        sizes='(min-width: 1024px) 50vw, 100vw'
        priority={priority}
        className='absolute top-0 -left-full h-full w-[200%] max-w-none object-cover'
      />
    </div>
  );
}
