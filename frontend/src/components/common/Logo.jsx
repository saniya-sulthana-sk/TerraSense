export default function Logo() {
  return (
    <div className="brand-mark">
      <span className="brand-glyph">
        <svg viewBox="0 0 48 48" role="img" aria-label="TerraSense">
          <defs>
            <linearGradient id="brand-globe" x1="7" y1="5" x2="39" y2="43" gradientUnits="userSpaceOnUse">
              <stop stopColor="#A6C987" />
              <stop offset="1" stopColor="#3B7350" />
            </linearGradient>
            <linearGradient id="brand-earth" x1="13" y1="27" x2="37" y2="43" gradientUnits="userSpaceOnUse">
              <stop stopColor="#B8865E" />
              <stop offset="1" stopColor="#684735" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="24" r="21" fill="url(#brand-globe)" />
          <path d="M4.6 25.5c5.4-3.1 10.1-.2 15.1 1.2 6.7 1.9 11.6-4.1 19.2-1.6 2 .7 3.8 1.8 5.4 3v15H4.6v-17.6Z" fill="url(#brand-earth)" />
          <path d="M7 29c6-3 9.6.1 14.4 1.1 6.5 1.4 11-3.3 18.4-1.3" stroke="#E2BE91" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M24 28c.1-5.8.2-10.1 1.2-15" stroke="#F3E9C9" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M25 17c-.8-7-6.1-9.4-12-7.1C14.3 15 19 18.1 25 17Z" fill="#D0E19E" />
          <path d="M25 15.8c1.4-6.7 6.4-9.2 12.1-6.3-2.2 5.8-6.7 8.3-12.1 6.3Z" fill="#91B76E" />
          <path d="M25 16c3-3.3 5.5-5 8.2-6" stroke="#E7EEC7" strokeWidth="1" strokeLinecap="round" />
        </svg>
      </span>
      <span className="brand-name">TerraSense</span>
    </div>
  );
}
