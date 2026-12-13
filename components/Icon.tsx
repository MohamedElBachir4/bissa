const paths = {
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  bag: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3" /></>,
  menu: <path d="M3.5 8h17M3.5 16h17" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  camera: <><path d="M3.5 8h4L9 5.5h6L16.5 8h4v11h-17V8Z" /><circle cx="12" cy="13" r="3.5" /></>,
  sparkle: <><path d="M12 3.5 14 9l5.5 2-5.5 2-2 5.5-2-5.5-5.500-2L10 9l2-5.500Z" /><path d="M18.500 16.500v4M16.500 18.500h4" /></>,
  truck: <><path d="M3 7h11v10H3zM14 10h4l3 3.500V17h-7" /><circle cx="7" cy="18" r="1.800" /><circle cx="17" cy="18" r="1.800" /></>,
  cash: <><path d="M3 6.500h18v11H3z" /><circle cx="12" cy="12" r="2.800" /><path d="M6 12h.01M18 12h.01" /></>,
  instagram: <><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" strokeWidth="2.2" /></>,
  facebook: <path d="M14 21v-8h3l.5-3.5H14V7.500c0-1 .5-1.800 2-1.800h1.700V2.800S16.500 2.500 15.200 2.500c-2.700 0-4.400 1.700-4.400 4.600v2.400H7.800V13h3v8" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  trash: <><path d="M5 7h14M10 7V5h4v2M8 7l1 12h6l1-12" /></>,
  check: <path d="M5 12.5 9.5 17 19 7.5" />,
  chevron: <path d="M9 5l7 7-7 7" />,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 5.6-7 10-7 10Z" />,
};

export type IconName = keyof typeof paths;

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
