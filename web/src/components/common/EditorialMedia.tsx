import { useId } from 'react';
import type { BookType } from '../../types/publishing';

export type MediaTone = 'navy' | 'blue' | 'slate' | 'teal';

const TONE_PALETTE: Record<
  MediaTone,
  { bg: string; bgDark: string; accent: string; light: string; line: string }
> = {
  navy: {
    bg: '#050505',
    bgDark: '#050505',
    accent: '#D8FD34',
    light: '#F7F7F7',
    line: '#D8FD34',
  },
  blue: {
    bg: '#1B1C1C',
    bgDark: '#050505',
    accent: '#D8FD34',
    light: '#F6F3F2',
    line: '#C5C9AD',
  },
  slate: {
    bg: '#303030',
    bgDark: '#1B1C1C',
    accent: '#D8FD34',
    light: '#F7F7F7',
    line: '#D8FD34',
  },
  teal: {
    bg: '#232618',
    bgDark: '#050505',
    accent: '#D8FD34',
    light: '#F7F7F7',
    line: '#B2D400',
  },
};

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function wrapLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return ['Xilvora Ink'];

  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
      }
      current = word.length > maxChars ? `${word.slice(0, maxChars - 1)}…` : word;
      if (lines.length === maxLines - 1) {
        break;
      }
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  const consumed = lines.join(' ').replace(/…$/, '').split(/\s+/).length;
  if (consumed < words.length && lines.length > 0) {
    const lastIdx = lines.length - 1;
    const trimmed = lines[lastIdx].replace(/…$/, '');
    lines[lastIdx] =
      trimmed.length >= maxChars
        ? `${trimmed.slice(0, maxChars - 1)}…`
        : `${trimmed}…`;
  }

  return lines;
}

export interface JournalCoverSvgProps {
  title: string;
  abbreviation: string;
  tone?: MediaTone;
  className?: string;
}

export function JournalCoverSvg({
  title,
  abbreviation,
  tone = 'navy',
  className = '',
}: JournalCoverSvgProps) {
  const patternId = useId();
  const palette = TONE_PALETTE[tone];
  const seed = hashString(`${title}-${abbreviation}`);
  const titleLines = wrapLines(title, 20, 4);
  const ringOffset = (seed % 28) + 12;
  const hasWidth = /\bw-/.test(className);
  const hasHeight = /\bh-/.test(className);
  const sizeClasses = `${hasHeight ? '' : 'h-auto'} ${hasWidth ? '' : 'w-full'}`.trim();

  return (
    <svg
      viewBox="0 0 220 300"
      role="img"
      aria-label={`Journal cover for ${title}`}
      className={`block select-none overflow-hidden rounded-editorial border border-border ${sizeClasses} ${className}`}
    >
      <defs>
        <pattern
          id={patternId}
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke={palette.line}
            strokeOpacity="0.16"
            strokeWidth="0.75"
          />
        </pattern>
      </defs>

      <rect width="220" height="300" fill="#FFFFFF" />
      <rect x="0" y="0" width="220" height="208" fill={palette.bg} />
      <rect x="0" y="0" width="220" height="208" fill={`url(#${patternId})`} />

      {/* Left architectural spine accent */}
      <rect x="0" y="0" width="12" height="300" fill={palette.bgDark} />
      <rect x="12" y="0" width="3" height="300" fill={palette.accent} />

      {/* Top brand bar */}
      <text
        x="26"
        y="30"
        fill={palette.light}
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="9"
        fontWeight="700"
        letterSpacing="1.6"
      >
        XILVORA INK · JOURNAL
      </text>
      <line
        x1="26"
        y1="40"
        x2="198"
        y2="40"
        stroke={palette.line}
        strokeOpacity="0.45"
        strokeWidth="1"
      />

      {/* Journal Title */}
      <text
        x="26"
        y="74"
        fill="#FFFFFF"
        fontFamily="Georgia, Cambria, serif"
        fontSize="15.5"
        fontWeight="700"
      >
        {titleLines.map((line, index) => (
          <tspan key={line + index} x="26" dy={index === 0 ? 0 : 21}>
            {line}
          </tspan>
        ))}
      </text>

      {/* Geometric motif */}
      <g transform={`translate(148, ${142 + (ringOffset % 16)})`} opacity="0.26">
        <circle
          cx="22"
          cy="22"
          r="34"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.25"
        />
        <circle
          cx="22"
          cy="22"
          r="20"
          fill="none"
          stroke={palette.light}
          strokeWidth="1"
        />
        <line
          x1="-14"
          y1="22"
          x2="58"
          y2="22"
          stroke="#FFFFFF"
          strokeWidth="1"
        />
      </g>

      {/* Lower white editorial band */}
      <rect x="15" y="208" width="205" height="92" fill="#FFFFFF" />
      <line x1="15" y1="208" x2="220" y2="208" stroke="#DFE5EA" strokeWidth="1" />

      <text
        x="26"
        y="236"
        fill={palette.bg}
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="13"
        fontWeight="700"
        letterSpacing="0.4"
      >
        {abbreviation.slice(0, 18)}
      </text>
      <text
        x="26"
        y="256"
        fill="#657482"
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="9.5"
        fontWeight="500"
      >
        Peer-Reviewed Demo Edition
      </text>
      <rect
        x="26"
        y="269"
        width="64"
        height="16"
        rx="3"
        fill={palette.light}
      />
      <text
        x="34"
        y="280"
        fill={palette.bg}
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="8.5"
        fontWeight="700"
      >
        DEMO SERIES
      </text>
    </svg>
  );
}

export interface BookCoverSvgProps {
  title: string;
  subtitle?: string;
  bookType?: BookType | string;
  tone?: MediaTone;
  className?: string;
}

export function BookCoverSvg({
  title,
  subtitle,
  bookType = 'Monograph',
  tone = 'navy',
  className = '',
}: BookCoverSvgProps) {
  const palette = TONE_PALETTE[tone];
  const seed = hashString(`${title}-${bookType}`);
  const titleLines = wrapLines(title, 19, 4);
  const subtitleLines = subtitle ? wrapLines(subtitle, 28, 2) : [];
  const barWidth = 42 + (seed % 50);
  const hasWidth = /\bw-/.test(className);
  const hasHeight = /\bh-/.test(className);
  const sizeClasses = `${hasHeight ? '' : 'h-auto'} ${hasWidth ? '' : 'w-full'}`.trim();

  return (
    <svg
      viewBox="0 0 220 310"
      role="img"
      aria-label={`Book cover for ${title}`}
      className={`block select-none overflow-hidden rounded-editorial border border-border ${sizeClasses} ${className}`}
    >
      <rect width="220" height="310" fill="#F5F7F9" />
      <rect x="0" y="0" width="14" height="310" fill={palette.bgDark} />
      <rect x="14" y="0" width="4" height="310" fill={palette.accent} />

      {/* Top classification band */}
      <rect x="18" y="0" width="202" height="44" fill={palette.bg} />
      <text
        x="28"
        y="27"
        fill="#FFFFFF"
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="1.2"
      >
        {bookType.toUpperCase()}
      </text>

      {/* Main title area */}
      <text
        x="28"
        y="84"
        fill="#050505"
        fontFamily="Newsreader, Georgia, Cambria, serif"
        fontSize="16"
        fontWeight="600"
      >
        {titleLines.map((line, idx) => (
          <tspan key={line + idx} x="28" dy={idx === 0 ? 0 : 21}>
            {line}
          </tspan>
        ))}
      </text>

      {subtitleLines.length > 0 && (
        <text
          x="28"
          y={94 + titleLines.length * 21}
          fill="#6B6B6B"
          fontFamily="Outfit, system-ui, sans-serif"
          fontSize="11"
        >
          {subtitleLines.map((line, idx) => (
            <tspan key={line + idx} x="28" dy={idx === 0 ? 0 : 15}>
              {line}
            </tspan>
          ))}
        </text>
      )}

      {/* Lower geometric plate */}
      <rect x="28" y="198" width="174" height="72" rx="3" fill={palette.bg} />
      <rect
        x="40"
        y="214"
        width={barWidth}
        height="6"
        rx="2"
        fill={palette.accent}
      />
      <rect
        x="40"
        y="228"
        width={130}
        height="3"
        rx="1.5"
        fill={palette.light}
        fillOpacity="0.65"
      />
      <rect
        x="40"
        y="238"
        width={96}
        height="3"
        rx="1.5"
        fill={palette.light}
        fillOpacity="0.45"
      />
      <circle
        cx="176"
        cy="242"
        r="14"
        fill="none"
        stroke={palette.light}
        strokeOpacity="0.55"
        strokeWidth="1.25"
      />

      {/* Publisher imprint footer */}
      <line x1="28" y1="284" x2="202" y2="284" stroke="#E8E8E8" strokeWidth="1" />
      <text
        x="28"
        y="298"
        fill="#050505"
        fontFamily="Outfit, system-ui, sans-serif"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="1"
      >
        XILVORA INK
      </text>
      <circle cx="136" cy="295" r="3" fill="#D8FD34" />
      <text
        x="145"
        y="298"
        fill="#6B6B6B"
        fontFamily="Outfit, system-ui, sans-serif"
        fontSize="8.5"
      >
        DEMO PRESS
      </text>
    </svg>
  );
}

export interface ArticleDiagramSvgProps {
  diagramType: 'architecture' | 'chart' | 'network' | 'matrix';
  title: string;
  number?: string;
  className?: string;
}

export function ArticleDiagramSvg({
  diagramType,
  title,
  number,
  className = '',
}: ArticleDiagramSvgProps) {
  const seed = hashString(`${diagramType}-${title}-${number ?? ''}`);
  const label = number ? `${number}: ${title}` : title;

  return (
    <svg
      viewBox="0 0 640 280"
      role="img"
      aria-label={`Illustration for ${label}`}
      className={`block h-auto w-full rounded-editorial border border-border bg-white ${className}`}
    >
      <rect width="640" height="280" fill="#FFFFFF" />
      <rect x="0" y="0" width="640" height="36" fill="#F7F7F7" />
      <line x1="0" y1="36" x2="640" y2="36" stroke="#E8E8E8" strokeWidth="1" />
      <text
        x="20"
        y="22"
        fill="#050505"
        fontFamily="Outfit, system-ui, sans-serif"
        fontSize="11"
        fontWeight="700"
      >
        {number ? `${number.toUpperCase()} · ` : ''}
        {diagramType.toUpperCase()} SCHEMATIC (DEMONSTRATION FIGURE)
      </text>

      {diagramType === 'architecture' && (
        <g transform="translate(36, 62)">
          {[0, 1, 2, 3].map((idx) => {
            const x = idx * 146;
            const fill = idx === 1 ? '#D8FD34' : idx === 2 ? '#050505' : '#F7F7F7';
            const stroke = '#050505';
            const textColor = idx === 2 ? '#FFFFFF' : '#050505';
            const names = ['Input Layer', 'Encoder Core', 'Policy Engine', 'Verification'];
            return (
              <g key={names[idx]}>
                <rect
                  x={x}
                  y={32}
                  width={118}
                  height={92}
                  rx={8}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="1.5"
                />
                <text
                  x={x + 59}
                  y={74}
                  textAnchor="middle"
                  fill={textColor}
                  fontFamily="Outfit, system-ui, sans-serif"
                  fontSize="11.5"
                  fontWeight="700"
                >
                  {names[idx]}
                </text>
                <text
                  x={x + 59}
                  y={94}
                  textAnchor="middle"
                  fill={idx === 2 ? '#D8FD34' : '#6B6B6B'}
                  fontFamily="Outfit, system-ui, sans-serif"
                  fontSize="9.5"
                >
                  Stage 0{idx + 1}
                </text>
                {idx < 3 && (
                  <path
                    d={`M ${x + 120} 78 L ${x + 144} 78`}
                    stroke="#050505"
                    strokeWidth="2"
                  />
                )}
              </g>
            );
          })}
          <rect
            x="146"
            y="148"
            width="264"
            height="34"
            rx="8"
            fill="#F6F3F2"
            stroke="#050505"
            strokeDasharray="4 3"
          />
          <text
            x="278"
            y="169"
            textAnchor="middle"
            fill="#050505"
            fontFamily="Outfit, system-ui, sans-serif"
            fontSize="10.5"
            fontWeight="600"
          >
            Telemetry & Audit Feedback Channel
          </text>
        </g>
      )}

      {diagramType === 'chart' && (
        <g transform="translate(56, 56)">
          <line x1="40" y1="16" x2="40" y2="176" stroke="#050505" strokeWidth="1.25" />
          <line x1="40" y1="176" x2="540" y2="176" stroke="#050505" strokeWidth="1.25" />
          {[48, 90, 132].map((y) => (
            <line
              key={y}
              x1="40"
              y1={y}
              x2="540"
              y2={y}
              stroke="#E8E8E8"
              strokeDasharray="3 3"
            />
          ))}
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const h1 = 44 + ((seed + idx * 29) % 95);
            const h2 = 34 + ((seed + idx * 17) % 82);
            const x = 68 + idx * 78;
            return (
              <g key={idx}>
                <rect
                  x={x}
                  y={176 - h1}
                  width="22"
                  height={h1}
                  rx="3"
                  fill="#D8FD34"
                  stroke="#050505"
                  strokeWidth="1"
                />
                <rect
                  x={x + 26}
                  y={176 - h2}
                  width="22"
                  height={h2}
                  rx="3"
                  fill="#050505"
                />
                <text
                  x={x + 24}
                  y="194"
                  textAnchor="middle"
                  fill="#6B6B6B"
                  fontFamily="Outfit, system-ui, sans-serif"
                  fontSize="10"
                >
                  C{idx + 1}
                </text>
              </g>
            );
          })}
          <rect x="380" y="14" width="12" height="12" rx="2" fill="#D8FD34" stroke="#050505" strokeWidth="1" />
          <text x="398" y="24" fill="#050505" fontSize="10" fontFamily="Outfit, sans-serif">
            Proposed Model
          </text>
          <rect x="480" y="14" width="12" height="12" rx="2" fill="#050505" />
          <text x="498" y="24" fill="#050505" fontSize="10" fontFamily="Outfit, sans-serif">
            Baseline
          </text>
        </g>
      )}

      {diagramType === 'network' && (
        <g transform="translate(40, 52)">
          {[
            [90, 96, 220, 46, '#6B6B6B'],
            [90, 96, 220, 146, '#D8FD34'],
            [220, 46, 370, 54, '#6B6B6B'],
            [220, 46, 370, 138, '#6B6B6B'],
            [220, 146, 370, 138, '#D8FD34'],
            [370, 54, 490, 96, '#6B6B6B'],
            [370, 138, 490, 96, '#D8FD34'],
          ].map(([x1, y1, x2, y2, strokeColor], idx) => (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={String(strokeColor)}
              strokeWidth={strokeColor === '#D8FD34' ? '3' : '1.5'}
              strokeOpacity={strokeColor === '#D8FD34' ? '1' : '0.45'}
            />
          ))}
          {[
            { cx: 90, cy: 96, label: 'N0', fill: '#050505', text: '#FFFFFF' },
            { cx: 220, cy: 46, label: 'N1', fill: '#303030', text: '#FFFFFF' },
            { cx: 220, cy: 146, label: 'N2', fill: '#D8FD34', text: '#050505' },
            { cx: 370, cy: 54, label: 'N3', fill: '#303030', text: '#FFFFFF' },
            { cx: 370, cy: 138, label: 'N4', fill: '#D8FD34', text: '#050505' },
            { cx: 490, cy: 96, label: 'Out', fill: '#050505', text: '#D8FD34' },
          ].map((node) => (
            <g key={node.label}>
              <circle
                cx={node.cx}
                cy={node.cy}
                r="24"
                fill={node.fill}
                stroke="#050505"
                strokeWidth="2"
              />
              <text
                x={node.cx}
                y={node.cy + 4}
                textAnchor="middle"
                fill={node.text}
                fontFamily="Outfit, system-ui, sans-serif"
                fontSize="11"
                fontWeight="700"
              >
                {node.label}
              </text>
            </g>
          ))}
        </g>
      )}

      {diagramType === 'matrix' && (
        <g transform="translate(150, 58)">
          {Array.from({ length: 4 }).map((_, row) =>
            Array.from({ length: 6 }).map((__, col) => {
              const intensity = ((seed + row * 7 + col * 11) % 5) / 4;
              const fill =
                intensity > 0.75
                  ? '#050505'
                  : intensity > 0.5
                    ? '#D8FD34'
                    : intensity > 0.25
                      ? '#E8E8E8'
                      : '#F7F7F7';
              const textColor = intensity > 0.75 ? '#D8FD34' : '#050505';
              return (
                <g key={`${row}-${col}`}>
                  <rect
                    x={col * 56}
                    y={row * 42}
                    width="50"
                    height="36"
                    rx="4"
                    fill={fill}
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                  />
                  <text
                    x={col * 56 + 25}
                    y={row * 42 + 22}
                    textAnchor="middle"
                    fill={textColor}
                    fontFamily="Outfit, system-ui, sans-serif"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {(0.2 + intensity * 0.75).toFixed(2)}
                  </text>
                </g>
              );
            }),
          )}
        </g>
      )}

      <text
        x="20"
        y="264"
        fill="#6B6B6B"
        fontFamily="Outfit, system-ui, sans-serif"
        fontSize="10"
      >
        {title.length > 78 ? `${title.slice(0, 75)}…` : title}
      </text>
    </svg>
  );
}

export interface ScholarAvatarSvgProps {
  name: string;
  tone?: MediaTone;
  className?: string;
}

export function ScholarAvatarSvg({
  name,
  tone = 'blue',
  className = '',
}: ScholarAvatarSvgProps) {
  const palette = TONE_PALETTE[tone];
  const parts = name
    .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mx\.)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : (parts[0]?.slice(0, 2) ?? 'XI').toUpperCase();
  const hasWidth = /\bw-/.test(className);
  const hasHeight = /\bh-/.test(className);
  const sizeClasses = `${hasHeight ? '' : 'h-14'} ${hasWidth ? '' : 'w-14'}`.trim();

  return (
    <svg
      viewBox="0 0 80 80"
      role="img"
      aria-label={`Portrait monogram for ${name}`}
      className={`block shrink-0 rounded-full border border-border ${sizeClasses} ${className}`}
    >
      <rect width="80" height="80" rx="40" fill={palette.light} />
      <circle
        cx="40"
        cy="40"
        r="34"
        fill="none"
        stroke={palette.accent}
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <text
        x="40"
        y="46"
        textAnchor="middle"
        fill={palette.bg}
        fontFamily="Georgia, Cambria, serif"
        fontSize="22"
        fontWeight="700"
      >
        {initials}
      </text>
    </svg>
  );
}

export interface BrandWordmarkProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export function BrandWordmark({
  variant = 'dark',
  className = '',
}: BrandWordmarkProps) {
  const isLight = variant === 'light';
  const primaryColor = isLight ? '#FFFFFF' : '#050505';

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span
        className="font-sans text-[22px] font-bold tracking-tight leading-none"
        style={{ color: primaryColor }}
      >
        Xilvora Ink
      </span>
      <span
        className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-lime"
        aria-hidden="true"
      />
    </span>
  );
}

export default EditorialMediaRoot;

function EditorialMediaRoot() {
  return null;
}
