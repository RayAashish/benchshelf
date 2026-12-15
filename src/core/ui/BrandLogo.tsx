interface BrandLogoProps {
  variant?: "auto" | "light" | "dark" | "mono";
  className?: string;
}

/**
 * Benchshelf geometric workbench + shelf mark.
 * Crisp from 16 px menu-bar icons up to 1024 px app icons without letters, boxes, or clichés.
 */
export function BrandLogo({ variant = "auto", className = "h-7 w-7" }: BrandLogoProps) {
  const shelfFill =
    variant === "mono"
      ? "currentColor"
      : variant === "dark"
        ? "#7CA0FF"
        : variant === "light"
          ? "#2F5BEA"
          : "var(--accent-tint-text)";
  const frameFill =
    variant === "mono"
      ? "currentColor"
      : variant === "dark"
        ? "#F2F1ED"
        : variant === "light"
          ? "#1B1B1A"
          : "var(--text)";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Upper shelf bar */}
      <rect x="6" y="5.5" width="13.5" height="4" rx="2" fill={shelfFill} />
      {/* Locator peg dot */}
      <circle cx="23.75" cy="7.5" r="2.25" fill={shelfFill} />
      {/* Main workbench slab */}
      <rect x="3.5" y="13.5" width="25" height="4.5" rx="2.25" fill={frameFill} />
      {/* Sturdy angled bench legs */}
      <path
        d="M8.5 17.5L6 26.5M23.5 17.5L26 26.5"
        stroke={frameFill}
        strokeWidth="3.25"
        strokeLinecap="round"
      />
    </svg>
  );
}
