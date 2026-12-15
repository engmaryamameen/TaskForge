type WordmarkProps = {
  inverse?: boolean;
  className?: string;
};

export function Wordmark({ inverse = false, className = '' }: WordmarkProps) {
  return (
    <span className={`inline-flex items-baseline font-[800] leading-none tracking-[-0.075em] ${inverse ? 'text-[#F5F8F7]' : 'text-[#142B3D]'} ${className}`}>
      Task<span className={inverse ? 'text-[#79D8CC]' : 'text-[#0B757A]'}>Forge</span>
    </span>
  );
}
