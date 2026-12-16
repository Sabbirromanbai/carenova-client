import Image from "next/image";

/**
 * Theme-aware CareNova logo.
 * Light: Sabbir's full lockup (navy "Care" reads well on lavender).
 * Dark: icon + white/gradient wordmark — no white box, navy never on dark.
 * `onDark` forces the dark variant (footer / dashboard sidebar).
 */
export default function BrandLogo({
  size = "md",
  onDark = false,
  priority = false,
}: {
  size?: "sm" | "md" | "lg";
  onDark?: boolean;
  priority?: boolean;
}) {
  const imgCls = size === "lg" ? "h-16 w-auto" : size === "sm" ? "h-10 w-auto" : "h-12 w-auto sm:h-14";
  const iconCls = size === "lg" ? "h-14 w-auto" : size === "sm" ? "h-9 w-auto" : "h-11 w-auto sm:h-12";
  const nameCls = size === "lg" ? "text-3xl" : size === "sm" ? "text-xl" : "text-2xl";
  const tagCls = size === "sm" ? "text-[9px]" : "text-[10.5px]";

  const darkVariant = (
    <span className="flex items-center gap-2.5">
      <Image src="/logo-icon.png" alt="" width={64} height={56} priority={priority} className={iconCls} />
      <span className="leading-none">
        <span className={`font-display block font-extrabold tracking-tight text-white ${nameCls}`}>
          Care<span className="grad-text">Nova</span>
        </span>
        <span className={`mt-1 block font-bold tracking-wide text-violet-300 ${tagCls}`}>
          Smart Care. Better Health.
        </span>
      </span>
    </span>
  );

  if (onDark) return <span className="inline-flex">{darkVariant}</span>;

  return (
    <span className="inline-flex items-center">
      <Image
        src="/logo.png"
        alt="CareNova — Smart Care. Better Health."
        width={220}
        height={72}
        priority={priority}
        className={`${imgCls} dark:hidden`}
      />
      <span className="hidden dark:inline-flex">{darkVariant}</span>
    </span>
  );
}
