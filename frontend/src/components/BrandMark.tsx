import brandMark from '../assets/brand-mark.svg';

interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 32 }: BrandMarkProps) {
  return <img alt="" aria-hidden="true" src={brandMark} width={size} height={size} />;
}
