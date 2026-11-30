interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'w-9 h-9' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="#0D9488" />
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="10"
        stroke="white"
        strokeOpacity="0.18"
      />
      <path
        d="M12.5 14.5H24.5L21 11M27.5 25.5H15.5L19 29"
        stroke="white"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 17.2L22.8 20L20 22.8L17.2 20L20 17.2Z"
        fill="#CCFBF1"
      />
    </svg>
  );
}
