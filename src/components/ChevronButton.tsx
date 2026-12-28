import type { MouseEventHandler } from 'react';

interface BaseProps {
  label: string;
  size?: 'md' | 'sm';
  variant?: 'dark' | 'light';
  className?: string;
  ariaLabel?: string;
}

interface ButtonProps extends BaseProps {
  href?: undefined;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  type?: 'button' | 'submit';
}

interface AnchorProps extends BaseProps {
  href: string;
  external?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export type ChevronButtonProps = ButtonProps | AnchorProps;

const CHEVRON_DOTS: Array<[number, number]> = [
  [3, 3],
  [7, 3],
  [6, 7],
  [10, 7],
  [9, 11],
  [13, 11],
  [6, 15],
  [10, 15],
  [3, 19],
  [7, 19],
];

function DotMatrixChevron({
  size = 18,
  color = '#FFFFFF',
  className = '',
  delayMs = 0,
}: {
  size?: number;
  color?: string;
  className?: string;
  delayMs?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 22"
      fill="none"
      aria-hidden="true"
      className={className}
      style={delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
    >
      {CHEVRON_DOTS.map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="1.45" fill={color} />
      ))}
    </svg>
  );
}

function ChevronButtonInner({
  label,
  size = 'md',
}: {
  label: string;
  size: 'md' | 'sm';
}) {
  const isSmall = size === 'sm';
  const waveCount = isSmall ? 5 : 7;

  return (
    <>
      <span className="chevron-btn__thumb" aria-hidden="true">
        <span className="chevron-btn__idle-icon flex items-center justify-center">
          <DotMatrixChevron size={isSmall ? 14 : 16} color="#FFFFFF" />
        </span>

        <span className="chevron-btn__wave absolute inset-0 flex items-center justify-around px-2">
          {Array.from({ length: waveCount }).map((_, idx) => (
            <DotMatrixChevron
              key={idx}
              size={isSmall ? 12 : 14}
              color="#FFFFFF"
              className="chevron-dot-wave shrink-0"
              delayMs={idx * 95}
            />
          ))}
        </span>
      </span>

      <span
        className={`chevron-btn__label whitespace-nowrap font-medium ${
          isSmall ? 'pl-[48px] pr-5 text-[13.5px]' : 'pl-[60px] pr-6 text-[15px]'
        }`}
      >
        {label}
      </span>
    </>
  );
}

export function ChevronButton(props: ChevronButtonProps) {
  const size = props.size ?? 'md';
  const variant = props.variant ?? 'dark';
  const heightClass = size === 'sm' ? 'h-[42px]' : 'h-[52px]';
  const variantClass = variant === 'light' ? 'chevron-btn--light' : '';
  const sizeClass = size === 'sm' ? 'chevron-btn--sm' : '';
  const baseClasses = `chevron-btn inline-flex items-center justify-center ${heightClass} ${sizeClass} ${variantClass} ${props.className ?? ''}`;

  if ('href' in props && props.href !== undefined) {
    return (
      <a
        href={props.href}
        target={props.external ? '_blank' : undefined}
        rel={props.external ? 'noreferrer noopener' : undefined}
        onClick={props.onClick}
        aria-label={props.ariaLabel ?? props.label}
        className={baseClasses}
      >
        <ChevronButtonInner label={props.label} size={size} />
      </a>
    );
  }

  return (
    <button
      type={props.type ?? 'button'}
      onClick={props.onClick}
      aria-label={props.ariaLabel ?? props.label}
      className={baseClasses}
    >
      <ChevronButtonInner label={props.label} size={size} />
    </button>
  );
}
