// Simple line icons drawn on a 24 x 24 grid. They take the colour of the text around them.
const SHAPES = {
  station: (
    <>
      <path d="M12 21.5s7-6.2 7-11.7a7 7 0 0 0-14 0c0 5.5 7 11.7 7 11.7Z" />
      <circle cx="12" cy="9.8" r="2.5" />
    </>
  ),
  bike: (
    <>
      <circle cx="5.5" cy="16" r="3.8" />
      <circle cx="18.5" cy="16" r="3.8" />
      <path d="M5.5 16 9 8.5h6.5L12 16H5.5M9 8.5 12 16M15 6h2.2l1.3 10M7.3 6h3" />
    </>
  ),
  ride: (
    <>
      <circle cx="6" cy="18.5" r="2.3" />
      <circle cx="18" cy="5.5" r="2.3" />
      <path d="M8.3 18.5h7.2a3.2 3.2 0 0 0 0-6.5h-7a3.2 3.2 0 0 1 0-6.5h7.2" />
    </>
  ),
  history: (
    <>
      <circle cx="12" cy="12" r="8.7" />
      <path d="M12 7v5.2l3.4 2" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8" r="3.9" />
      <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  report: (
    <>
      <path d="M12 3.8 2.8 19.8h18.4L12 3.8Z" />
      <path d="M12 10v4.5M12 17.2v.1" />
    </>
  ),
  chart: <path d="M4 20.5h16M6.5 20v-7M12 20V4.5M17.5 20v-11" />,
  leaf: (
    <>
      <path d="M5 18.5C3.5 10 9 4.5 20 4.5c.3 11-5 16.5-13 14.5" />
      <path d="M4 21c2-5 5.5-8 10-10" />
    </>
  ),
  energy: <path d="M13.5 2.8 5 13.5h6l-1 7.7L19 10.5h-6.2l.7-7.7Z" />,
  cost: (
    <>
      <rect x="2.8" y="6" width="18.4" height="12.5" rx="2.5" />
      <circle cx="12" cy="12.2" r="2.7" />
      <path d="M6 9.5v.1M18 15v.1" />
    </>
  ),
};

// Decorative only: the text next to the icon already says what it means.
function Icon({ name, size = 24 }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {SHAPES[name]}
    </svg>
  );
}

export default Icon;
