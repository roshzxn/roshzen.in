interface LogoProps {
  className?: string
  accentColor?: string
  primaryColor?: string
  title?: string
}

/**
 * Tightly cropped RoshZen geometric mark (pixel-fragment R/Z glyph).
 * Syncs live with `--portfolio-accent` when accentColor isn't explicitly overridden.
 */
export function RoshZenMark({
  className = 'h-6 w-auto',
  accentColor = 'var(--portfolio-accent, #E50914)',
  primaryColor = '#FFFFFF',
  title = 'RoshZen',
}: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="540 205 556 365"
      className={className}
      role="img"
      aria-label={title}
    >
      <g fill={accentColor}>
        <path d="M592 219h32v30h-32zM560 250h32v30h-32zM603 281h32v30h-32z" />
        <path d="M790 404L818 432L724 495L566 553Z" />
      </g>
      <g fill={primaryColor}>
        <path d="M659 240H949C1009 240 1057 283 1057 336.5S1009 433 949 433H943L874 369H948C966 369 981 355 981 337.5S966 306 948 306H715Z" />
        <path d="M792 369H874L1080 553H986Z" />
        <path d="M691 369H756L773 387L557 531Z" />
      </g>
    </svg>
  )
}

/**
 * Full RoshZen geometric mark + stroked ROSHZEN wordmark lockup.
 */
export function RoshZenFullLogo({
  className = 'h-16 w-auto',
  accentColor = 'var(--portfolio-accent, #E50914)',
  primaryColor = '#FFFFFF',
  title = 'RoshZen Logo',
}: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="340 205 985 500"
      className={className}
      role="img"
      aria-label={title}
    >
      <g fill={accentColor}>
        <path d="M592 219h32v30h-32zM560 250h32v30h-32zM603 281h32v30h-32z" />
        <path d="M790 404L818 432L724 495L566 553Z" />
      </g>
      <g fill={primaryColor}>
        <path d="M659 240H949C1009 240 1057 283 1057 336.5S1009 433 949 433H943L874 369H948C966 369 981 355 981 337.5S966 306 948 306H715Z" />
        <path d="M792 369H874L1080 553H986Z" />
        <path d="M691 369H756L773 387L557 531Z" />
        <path d="M355 619H432C450 619 461 628 461 642S450 664 434 665L461 689H436L401 657H433C441 657 446 651 446 645S441 633 433 633H369ZM367 651H381V689H367Z" />
      </g>
      <g fill="none" stroke={primaryColor} strokeWidth="13">
        <rect x="524" y="630.5" width="75" height="52" rx="15" />
        <path d="M743 630.5H685C668 630.5 668 656.5 685 656.5H727C744 656.5 744 682.5 727 682.5H668" />
        <path d="M814 624V689M880 624V689M814 656.5H880" />
        <path d="M1087 630.5H1158M1087 656.5H1158M1087 682.5H1158" />
        <path d="M1237 689V631L1308 682V624" strokeLinejoin="bevel" />
      </g>
      <path d="M948 630.5H1019L955 682.5H1028" fill="none" stroke={accentColor} strokeWidth="13" />
    </svg>
  )
}

/**
 * Compact horizontal wordmark-only ROSHZEN SVG for sleek navbars/headers.
 */
export function RoshZenWordmark({
  className = 'h-3.5 w-auto',
  accentColor = 'var(--portfolio-accent, #E50914)',
  primaryColor = '#FFFFFF',
  title = 'RoshZen',
}: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="345 608 978 96"
      className={className}
      role="img"
      aria-label={title}
    >
      <path
        fill={primaryColor}
        d="M355 619H432C450 619 461 628 461 642S450 664 434 665L461 689H436L401 657H433C441 657 446 651 446 645S441 633 433 633H369ZM367 651H381V689H367Z"
      />
      <g fill="none" stroke={primaryColor} strokeWidth="13">
        <rect x="524" y="630.5" width="75" height="52" rx="15" />
        <path d="M743 630.5H685C668 630.5 668 656.5 685 656.5H727C744 656.5 744 682.5 727 682.5H668" />
        <path d="M814 624V689M880 624V689M814 656.5H880" />
        <path d="M1087 630.5H1158M1087 656.5H1158M1087 682.5H1158" />
        <path d="M1237 689V631L1308 682V624" strokeLinejoin="bevel" />
      </g>
      <path d="M948 630.5H1019L955 682.5H1028" fill="none" stroke={accentColor} strokeWidth="13" />
    </svg>
  )
}
