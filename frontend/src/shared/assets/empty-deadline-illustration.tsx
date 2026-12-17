/** A small calendar scene for an empty deadline filter. Decorative; nearby text carries the meaning. */
export function EmptyDeadlineIllustration() {
  return (
    <svg viewBox="0 0 220 132" fill="none" className="h-32 w-52" aria-hidden="true" focusable="false">
      <ellipse cx="110" cy="116" rx="81" ry="9" fill="#DDECE9" opacity=".7" />
      <circle cx="37" cy="50" r="18" fill="#E8F6F2" />
      <circle cx="188" cy="31" r="11" fill="#E8F6F2" />
      <path d="M40 94c-6-12-4-26 4-36" stroke="#B7DCD5" strokeWidth="2" strokeLinecap="round" />
      <rect x="55" y="16" width="111" height="94" rx="16" fill="white" stroke="#B8DAD4" strokeWidth="2" />
      <path d="M55 32c0-9 7-16 16-16h79c9 0 16 7 16 16v13H55V32Z" fill="#E7F5F1" />
      <path d="M83 12v13m55-13v13" stroke="#278579" strokeWidth="5" strokeLinecap="round" />
      <path d="M74 58h19m14 0h19m14 0h8M74 72h19m14 0h19m14 0h8M74 86h19m14 0h19" stroke="#D6E8E4" strokeWidth="6" strokeLinecap="round" />
      <circle cx="146" cy="84" r="22" fill="#76D7C4" stroke="white" strokeWidth="4" className="empty-deadline-orbit" />
      <path d="m136 84 7 7 13-15" stroke="#112226" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m33 27 2-5 2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm157 44 1.5-4 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" fill="#76D7C4" />
    </svg>
  );
}
