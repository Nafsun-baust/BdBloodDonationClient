import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md";
  light?: boolean;
  className?: string;
}

export function BrandLogo({
  href = "/",
  size = "md",
  light = false,
  className,
}: BrandLogoProps) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex items-center justify-center rounded-xl bg-rose-700 text-white shadow-sm shadow-rose-700/25",
          size === "sm" ? "h-8 w-8" : "h-9 w-9"
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className={size === "sm" ? "h-4 w-4" : "h-5 w-5"}
          aria-hidden="true"
        >
          <path d="M12 2.25C12 2.25 5.25 10.02 5.25 14.625C5.25 18.352 8.273 21.375 12 21.375C15.727 21.375 18.75 18.352 18.75 14.625C18.75 10.02 12 2.25 12 2.25ZM10.875 17.625C9.218 17.625 7.875 16.282 7.875 14.625C7.875 14.211 8.211 13.875 8.625 13.875C9.039 13.875 9.375 14.211 9.375 14.625C9.375 15.453 10.047 16.125 10.875 16.125C11.289 16.125 11.625 16.461 11.625 16.875C11.625 17.289 11.289 17.625 10.875 17.625Z" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-extrabold tracking-tight",
            size === "sm" ? "text-base" : "text-lg",
            light ? "text-white" : "text-slate-900"
          )}
        >
          Rokto<span className={light ? "text-rose-400" : "text-rose-700"}>Bondhu</span>
        </span>
        <span
          className={cn(
            "text-[10px] font-semibold tracking-wider uppercase",
            light ? "text-slate-400" : "text-slate-500"
          )}
        >
          BD Blood Network
        </span>
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="focus:outline-none">
      {content}
    </Link>
  );
}
