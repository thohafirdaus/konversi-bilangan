interface LogoProps {
  className?: string;
}

/** Logo mark: grid biner 4×4, sama dengan ikon PWA. */
const Logo = ({ className }: LogoProps) => (
  <svg
    viewBox="0 0 48 48"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <rect width="48" height="48" rx="12" fill="#0369a1" />
    <g fill="#ffffff">
      <rect x="10.5" y="10.5" width="5.5" height="5.5" rx="1.3" />
      <rect x="17.67" y="10.5" width="5.5" height="5.5" rx="1.3" />
      <rect x="32" y="10.5" width="5.5" height="5.5" rx="1.3" />
      <rect x="10.5" y="17.67" width="5.5" height="5.5" rx="1.3" />
      <rect x="24.83" y="17.67" width="5.5" height="5.5" rx="1.3" />
      <rect x="32" y="17.67" width="5.5" height="5.5" rx="1.3" />
      <rect x="17.67" y="24.83" width="5.5" height="5.5" rx="1.3" />
      <rect x="24.83" y="24.83" width="5.5" height="5.5" rx="1.3" />
      <rect x="10.5" y="32" width="5.5" height="5.5" rx="1.3" />
      <rect x="24.83" y="32" width="5.5" height="5.5" rx="1.3" />
    </g>
  </svg>
);

export default Logo;
