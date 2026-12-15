import { useId } from 'react';

export default function SoilArtwork({ className = '' }) {
  const artworkId = `soil-art-${useId().replace(/:/g, '')}`;
  const earthId = `${artworkId}-earth`;
  const soilId = `${artworkId}-soil`;
  const leafId = `${artworkId}-leaf`;
  const shadowId = `${artworkId}-shadow`;
  const globeId = `${artworkId}-globe`;

  return (
    <div className={`soil-artwork ${className}`} aria-hidden="true">
      <svg viewBox="0 0 520 520" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id={earthId} cx="0" cy="0" r="1" gradientTransform="matrix(250 265 -250 235 135 100)" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F4D58A" />
            <stop offset=".48" stopColor="#8BAE72" />
            <stop offset="1" stopColor="#315941" />
          </radialGradient>
          <linearGradient id={soilId} x1="120" y1="280" x2="397" y2="440" gradientUnits="userSpaceOnUse">
            <stop stopColor="#98694A" />
            <stop offset=".55" stopColor="#684735" />
            <stop offset="1" stopColor="#352D28" />
          </linearGradient>
          <linearGradient id={leafId} x1="245" y1="80" x2="333" y2="205" gradientUnits="userSpaceOnUse">
            <stop stopColor="#C5D991" />
            <stop offset="1" stopColor="#527D4C" />
          </linearGradient>
          <filter id={shadowId} x="30" y="52" width="460" height="460" colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="18" />
          </filter>
          <clipPath id={globeId}>
            <circle cx="260" cy="256" r="190" />
          </clipPath>
        </defs>
        <ellipse cx="267" cy="455" rx="162" ry="28" fill="#192D21" fillOpacity=".22" filter={`url(#${shadowId})`} />
        <circle cx="260" cy="256" r="194" fill="#244A36" fillOpacity=".16" />
        <circle cx="260" cy="250" r="190" fill={`url(#${earthId})`} />
        <g clipPath={`url(#${globeId})`}>
          <path d="M56 273c55-43 113-20 162-4 60 20 111-30 187-16 32 6 55 25 80 46v214H46l10-240Z" fill={`url(#${soilId})`} />
          <path d="M60 282c61-42 105-16 161 0 59 17 111-29 182-13 30 7 59 27 83 48" stroke="#D4A274" strokeOpacity=".74" strokeWidth="8" />
          <path d="M100 357c45-23 74 5 113 11 47 7 88-31 141-13" stroke="#B58258" strokeOpacity=".7" strokeWidth="5" />
          <path d="M143 419c40-17 63 10 101 9 44-1 67-28 109-19" stroke="#A67752" strokeOpacity=".65" strokeWidth="4" />
          <circle cx="127" cy="328" r="4" fill="#E8C697" /><circle cx="365" cy="332" r="5" fill="#D9B585" />
          <circle cx="202" cy="389" r="3" fill="#C79569" /><circle cx="322" cy="401" r="4" fill="#D5A97D" />
          <path d="M258 283c2-29 1-59 8-89" stroke="#E8E3B8" strokeWidth="8" strokeLinecap="round" />
          <path className="artwork-leaf" d="M266 207c-2-45-39-69-81-59 7 38 38 60 81 59Z" fill={`url(#${leafId})`} />
          <path className="artwork-leaf" d="M263 202c7-49 42-76 87-62-10 42-43 66-87 62Z" fill="#86A964" />
          <path d="M267 205c22-28 42-44 66-54M261 207c-18-25-37-40-59-49" stroke="#E4EBC4" strokeOpacity=".68" strokeWidth="3" strokeLinecap="round" />
          <path d="M261 279c-18 17-28 36-32 58m38-59c22 16 32 31 39 48m-77-20c-18 2-33 10-45 24m120-13c15 2 28 10 37 22" stroke="#D9C09A" strokeWidth="4" strokeLinecap="round" opacity=".8" />
        </g>
        <circle cx="260" cy="250" r="190" stroke="#F8F3DE" strokeOpacity=".54" strokeWidth="2" />
        <path d="M140 112c33-26 72-41 114-43" stroke="white" strokeOpacity=".52" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <span className="artwork-orbit artwork-orbit-one" />
      <span className="artwork-orbit artwork-orbit-two" />
      <span className="artwork-spark artwork-spark-one" />
      <span className="artwork-spark artwork-spark-two" />
    </div>
  );
}
