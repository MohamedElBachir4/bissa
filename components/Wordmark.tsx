type Props = {
  className?: string;
  onDark?: boolean;
};

export function Wordmark({ className = "h-10 sm:h-12", onDark = false }: Props) {
  return (
    <img
      src="/logo.png"
      alt="Bissa"
      width={1834}
      height={732}
      className={`w-auto object-contain object-center ${onDark ? "brightness-0 invert" : ""} ${className}`}
    />
  );
}
