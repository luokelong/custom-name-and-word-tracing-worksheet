import React from 'react';
import type {
  HostTier,
  LetterCaseMode,
  LineHeightPt,
  PaperConfig,
  ThemeId,
  ThemeOption,
  TracingStyle,
} from '../types/print';
import {
  LINE_HEIGHT_OPTIONS,
  computeTracingSheetGeometry,
} from '../utils/tracingLayout';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white lines built for everyday low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#334155]', 'bg-[#94A3B8]'],
  },
  {
    id: 'cute-dino',
    name: 'Cute Dino',
    description: 'Sage green header with a friendly flat-vector dinosaur',
    isPro: true,
    swatchClasses: ['bg-[#58856F]', 'bg-[#A8D5BA]', 'bg-[#F2C97D]'],
  },
  {
    id: 'boho-rainbow',
    name: 'Boho Rainbow',
    description: 'Warm sand header with terracotta & pastel rainbow arches',
    isPro: true,
    swatchClasses: ['bg-[#FAF2E8]', 'bg-[#C77252]', 'bg-[#DFA85A]'],
  },
  {
    id: 'space-explorer',
    name: 'Space Explorer',
    description: 'Midnight navy header with vector rocket, planet & stars',
    isPro: true,
    swatchClasses: ['bg-[#1B2B4B]', 'bg-[#E86B58]', 'bg-[#F4C152]'],
  },
  {
    id: 'unicorn-magic',
    name: 'Unicorn Magic',
    description: 'Soft lavender header with a pastel vector unicorn & stars',
    isPro: true,
    swatchClasses: ['bg-[#8A6EA8]', 'bg-[#F5A9C4]', 'bg-[#F4C452]'],
  },
  {
    id: 'butterfly-garden',
    name: 'Butterfly Garden',
    description: 'Rose blush header with a vector butterfly & garden blossoms',
    isPro: true,
    swatchClasses: ['bg-[#D4788E]', 'bg-[#FAD4DF]', 'bg-[#9BD0B7]'],
  },
];

interface TracingThemePalette {
  pageFill: string;
  topLine: string;
  midLine: string;
  baseLine: string;
  dotFill: string;
  nameDateLabel: string;
  nameDateLine: string;
  footerMuted: string;
}

const THEME_PALETTES: Record<ThemeId, TracingThemePalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    topLine: '#94A3B8',
    midLine: '#CBD5E1',
    baseLine: '#475569',
    dotFill: '#334155',
    nameDateLabel: '#1E293B',
    nameDateLine: '#94A3B8',
    footerMuted: '#64748B',
  },
  'cute-dino': {
    pageFill: '#FFFFFF',
    topLine: '#84A894',
    midLine: '#B5CEBF',
    baseLine: '#4D7A63',
    dotFill: '#4D7A63',
    nameDateLabel: '#2D4F3E',
    nameDateLine: '#84A894',
    footerMuted: '#627E6F',
  },
  'boho-rainbow': {
    pageFill: '#FFFFFF',
    topLine: '#CFA089',
    midLine: '#E2C5B6',
    baseLine: '#A66950',
    dotFill: '#C77252',
    nameDateLabel: '#5B3A2C',
    nameDateLine: '#CFA089',
    footerMuted: '#8B6F60',
  },
  'space-explorer': {
    pageFill: '#FFFFFF',
    topLine: '#7C93B8',
    midLine: '#B2C2DC',
    baseLine: '#314B78',
    dotFill: '#2563EB',
    nameDateLabel: '#1B2B4B',
    nameDateLine: '#7C93B8',
    footerMuted: '#5D7092',
  },
  'unicorn-magic': {
    pageFill: '#FFFFFF',
    topLine: '#B79FD0',
    midLine: '#D7C7E8',
    baseLine: '#7D5FA0',
    dotFill: '#9B63B8',
    nameDateLabel: '#553C74',
    nameDateLine: '#B79FD0',
    footerMuted: '#7C6894',
  },
  'butterfly-garden': {
    pageFill: '#FFFFFF',
    topLine: '#D9A1B0',
    midLine: '#EBC7D1',
    baseLine: '#B85E75',
    dotFill: '#C95D7A',
    nameDateLabel: '#6E3244',
    nameDateLine: '#D9A1B0',
    footerMuted: '#946270',
  },
};

const PDF_SANS_FONT = '"Helvetica", Arial, sans-serif';

interface ThemeHeaderProps {
  themeId: ThemeId;
  safeLeft: number;
  safeRight: number;
  usableWidth: number;
  headerTopY: number;
  headerHeight: number;
  subtitleText: string;
}

function WorksheetThemeHeader({
  themeId,
  safeLeft,
  safeRight,
  usableWidth,
  headerTopY,
  headerHeight,
  subtitleText,
}: ThemeHeaderProps) {
  if (themeId === 'ink-saver') {
    const ruleY = headerTopY + headerHeight;
    return (
      <g>
        <text
          x={safeLeft}
          y={headerTopY + 21}
          fill="#111827"
          fontFamily={PDF_SANS_FONT}
          fontSize={18}
          fontWeight={700}
          dominantBaseline="alphabetic"
        >
          Name &amp; Word Tracing
        </text>
        <text
          x={safeRight}
          y={headerTopY + 20}
          fill="#64748B"
          fontFamily={PDF_SANS_FONT}
          fontSize={9.5}
          fontWeight={400}
          textAnchor="end"
          dominantBaseline="alphabetic"
        >
          {subtitleText}
        </text>
        <line
          x1={safeLeft}
          y1={ruleY}
          x2={safeRight}
          y2={ruleY}
          stroke="#CBD5E1"
          strokeWidth={0.9}
        />
      </g>
    );
  }

  if (themeId === 'cute-dino') {
    const dinoOriginX = safeRight - 96;
    const dinoOriginY = headerTopY + 8;

    return (
      <g>
        <rect
          x={safeLeft}
          y={headerTopY}
          width={usableWidth}
          height={headerHeight}
          rx={10}
          fill="#58856F"
        />

        {/* Subtle flat botanical accents */}
        <circle cx={safeLeft + usableWidth - 134} cy={headerTopY + 18} r={2.5} fill="#88B49B" />
        <circle cx={safeLeft + usableWidth - 122} cy={headerTopY + 46} r={3} fill="#76A48B" />
        <ellipse
          cx={safeLeft + usableWidth - 146}
          cy={headerTopY + 34}
          rx={5}
          ry={2.6}
          fill="#76A48B"
        />

        {/* Title & Subtitle */}
        <text
          x={safeLeft + 20}
          y={headerTopY + 30}
          fill="#FFFFFF"
          fontFamily={PDF_SANS_FONT}
          fontSize={19}
          fontWeight={700}
          dominantBaseline="alphabetic"
        >
          Name &amp; Word Tracing
        </text>
        <text
          x={safeLeft + 20}
          y={headerTopY + 48}
          fill="#DCECE2"
          fontFamily={PDF_SANS_FONT}
          fontSize={9.5}
          fontWeight={400}
          dominantBaseline="alphabetic"
        >
          {subtitleText}
        </text>

        {/* Flat-vector friendly dinosaur */}
        <g transform={`translate(${dinoOriginX}, ${dinoOriginY})`}>
          {/* Warm dorsal plates along back and neck */}
          <polygon points="34,12 40,6 42,15" fill="#F2C97D" />
          <polygon points="27,19 32,12 36,21" fill="#F2C97D" />
          <polygon points="20,24 25,18 29,25" fill="#F2C97D" />
          <polygon points="13,29 17,24 22,30" fill="#F2C97D" />

          {/* Tail + plump body + curved neck */}
          <path
            d="M 4 38 C 12 36, 15 24, 30 23 C 38 22, 41 12, 46 8 C 52 3, 64 4, 67 11 C 69 17, 63 22, 55 21 C 50 20, 50 28, 52 34 C 54 41, 48 45, 38 45 L 18 45 C 10 45, 4 42, 4 38 Z"
            fill="#A8D5BA"
          />

          {/* Soft cream tummy accent */}
          <path
            d="M 27 33 C 35 30, 44 33, 45 43 L 24 43 C 23 38, 24 35, 27 33 Z"
            fill="#EDF6F0"
          />

          {/* Stubby legs */}
          <rect x={20} y={42} width={8} height={9} rx={3.5} fill="#8EC4A5" />
          <rect x={38} y={42} width={8} height={9} rx={3.5} fill="#8EC4A5" />

          {/* Tiny toe nails */}
          <circle cx={26.5} cy={49.5} r={1.1} fill="#EDF6F0" />
          <circle cx={44.5} cy={49.5} r={1.1} fill="#EDF6F0" />

          {/* Dino eye, rosy cheek, and happy smile */}
          <circle cx={56.5} cy={11.5} r={2.2} fill="#1F3A2E" />
          <circle cx={57.2} cy={10.8} r={0.75} fill="#FFFFFF" />
          <circle cx={59.8} cy={15.2} r={2.2} fill="#E6A697" />
          <path
            d="M 59 17.6 Q 62.5 19.2 65 16.8"
            fill="none"
            stroke="#1F3A2E"
            strokeWidth={1.1}
            strokeLinecap="round"
          />

          {/* Cute spots */}
          <circle cx={28} cy={29} r={2.1} fill="#7DB596" />
          <circle cx={21} cy={34} r={1.6} fill="#7DB596" />
        </g>
      </g>
    );
  }

  if (themeId === 'boho-rainbow') {
    const rbCenterX = safeRight - 58;
    const rbBaseY = headerTopY + 52;

    return (
      <g>
        <rect
          x={safeLeft}
          y={headerTopY}
          width={usableWidth}
          height={headerHeight}
          rx={10}
          fill="#FAF2E8"
          stroke="#E9D8C7"
          strokeWidth={0.9}
        />

        {/* Title & Subtitle */}
        <text
          x={safeLeft + 20}
          y={headerTopY + 30}
          fill="#5B3A2C"
          fontFamily={PDF_SANS_FONT}
          fontSize={19}
          fontWeight={700}
          dominantBaseline="alphabetic"
        >
          Name &amp; Word Tracing
        </text>
        <text
          x={safeLeft + 20}
          y={headerTopY + 48}
          fill="#8E6C5B"
          fontFamily={PDF_SANS_FONT}
          fontSize={9.5}
          fontWeight={400}
          dominantBaseline="alphabetic"
        >
          {subtitleText}
        </text>

        {/* Decorative boho sparkle stars & dots */}
        <path
          d={`M ${rbCenterX - 54} ${headerTopY + 19} L ${rbCenterX - 52.4} ${headerTopY + 23.4} L ${rbCenterX - 48} ${headerTopY + 25} L ${rbCenterX - 52.4} ${headerTopY + 26.6} L ${rbCenterX - 54} ${headerTopY + 31} L ${rbCenterX - 55.6} ${headerTopY + 26.6} L ${rbCenterX - 60} ${headerTopY + 25} L ${rbCenterX - 55.6} ${headerTopY + 23.4} Z`}
          fill="#DFA85A"
        />
        <circle cx={rbCenterX - 42} cy={headerTopY + 14} r={2} fill="#C77252" />
        <circle cx={rbCenterX + 43} cy={headerTopY + 18} r={2.2} fill="#8EA998" />
        <circle cx={rbCenterX - 64} cy={headerTopY + 42} r={1.8} fill="#E4B4A3" />

        {/* Flat-vector 4-band Boho Rainbow Arch */}
        <path
          d={`M ${rbCenterX - 36} ${rbBaseY} A 36 36 0 0 1 ${rbCenterX + 36} ${rbBaseY}`}
          fill="none"
          stroke="#C77252"
          strokeWidth={5.2}
          strokeLinecap="round"
        />
        <path
          d={`M ${rbCenterX - 28} ${rbBaseY} A 28 28 0 0 1 ${rbCenterX + 28} ${rbBaseY}`}
          fill="none"
          stroke="#DFA85A"
          strokeWidth={5.2}
          strokeLinecap="round"
        />
        <path
          d={`M ${rbCenterX - 20} ${rbBaseY} A 20 20 0 0 1 ${rbCenterX + 20} ${rbBaseY}`}
          fill="none"
          stroke="#E4B4A3"
          strokeWidth={5.2}
          strokeLinecap="round"
        />
        <path
          d={`M ${rbCenterX - 12} ${rbBaseY} A 12 12 0 0 1 ${rbCenterX + 12} ${rbBaseY}`}
          fill="none"
          stroke="#8EA998"
          strokeWidth={5.2}
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (themeId === 'unicorn-magic') {
    const uniX = safeRight - 96;
    const uniY = headerTopY + 6;

    return (
      <g>
        <rect
          x={safeLeft}
          y={headerTopY}
          width={usableWidth}
          height={headerHeight}
          rx={10}
          fill="#8A6EA8"
        />

        {/* Title & Subtitle */}
        <text
          x={safeLeft + 20}
          y={headerTopY + 30}
          fill="#FFFFFF"
          fontFamily={PDF_SANS_FONT}
          fontSize={19}
          fontWeight={700}
          dominantBaseline="alphabetic"
        >
          Name &amp; Word Tracing
        </text>
        <text
          x={safeLeft + 20}
          y={headerTopY + 48}
          fill="#F3E8FF"
          fontFamily={PDF_SANS_FONT}
          fontSize={9.5}
          fontWeight={400}
          dominantBaseline="alphabetic"
        >
          {subtitleText}
        </text>

        {/* Floating golden sparkle stars & pastel dots */}
        <path
          d={`M ${safeRight - 134} ${headerTopY + 14} L ${safeRight - 132.4} ${headerTopY + 18.4} L ${safeRight - 128} ${headerTopY + 20} L ${safeRight - 132.4} ${headerTopY + 21.6} L ${safeRight - 134} ${headerTopY + 26} L ${safeRight - 135.6} ${headerTopY + 21.6} L ${safeRight - 140} ${headerTopY + 20} L ${safeRight - 135.6} ${headerTopY + 18.4} Z`}
          fill="#F4C452"
        />
        <path
          d={`M ${safeRight - 110} ${headerTopY + 38} L ${safeRight - 108.9} ${headerTopY + 41.1} L ${safeRight - 105.8} ${headerTopY + 42.2} L ${safeRight - 108.9} ${headerTopY + 43.3} L ${safeRight - 110} ${headerTopY + 46.4} L ${safeRight - 111.1} ${headerTopY + 43.3} L ${safeRight - 114.2} ${headerTopY + 42.2} L ${safeRight - 111.1} ${headerTopY + 41.1} Z`}
          fill="#F5A9C4"
        />
        <path
          d={`M ${safeRight - 18} ${headerTopY + 18} L ${safeRight - 16.9} ${headerTopY + 21.1} L ${safeRight - 13.8} ${headerTopY + 22.2} L ${safeRight - 16.9} ${headerTopY + 23.3} L ${safeRight - 18} ${headerTopY + 26.4} L ${safeRight - 19.1} ${headerTopY + 23.3} L ${safeRight - 22.2} ${headerTopY + 22.2} L ${safeRight - 19.1} ${headerTopY + 21.1} Z`}
          fill="#F4C452"
        />
        <circle cx={safeRight - 120} cy={headerTopY + 30} r={2} fill="#E9D5FF" />
        <circle cx={safeRight - 104} cy={headerTopY + 16} r={1.8} fill="#A5D8F3" />
        <circle cx={safeRight - 128} cy={headerTopY + 47} r={1.7} fill="#F4C452" />
        <circle cx={safeRight - 20} cy={headerTopY + 46} r={2} fill="#F5A9C4" />

        {/* Flat-vector Unicorn Illustration */}
        <g transform={`translate(${uniX}, ${uniY})`}>
          {/* Pastel flowing mane layers */}
          <path
            d="M 38 14 C 24 14, 16 24, 18 35 C 12 37, 10 45, 16 51 L 34 51 Z"
            fill="#A5D8F3"
          />
          <path
            d="M 41 12 C 30 14, 24 22, 26 32 C 20 35, 20 43, 25 51 L 38 51 Z"
            fill="#F5A9C4"
          />

          {/* Golden spiraled horn */}
          <polygon points="52,13 67,1 58,18" fill="#F4C452" />
          <line
            x1={56.4}
            y1={10.2}
            x2={60.2}
            y2={12.6}
            stroke="#D99B26"
            strokeWidth={1}
            strokeLinecap="round"
          />
          <line
            x1={60.6}
            y1={6.6}
            x2={63.5}
            y2={8.4}
            stroke="#D99B26"
            strokeWidth={1}
            strokeLinecap="round"
          />

          {/* Back ear */}
          <polygon points="44,14 48,4 52,14" fill="#F3E8FF" />

          {/* Snow-white head and curved neck */}
          <path
            d="M 28 52 C 30 38, 34 28, 39 20 C 43 13, 52 12, 58 17 L 68 26 C 72 29, 71 36, 65 38 C 60 39, 55 37, 51 34 C 49 40, 50 46, 52 52 Z"
            fill="#FFFFFF"
          />

          {/* Front ear & pastel pink inner ear */}
          <polygon points="41,17 44,5 50,15" fill="#FFFFFF" />
          <polygon points="43,15 45,8.5 48.2,14.2" fill="#F5A9C4" />

          {/* Pastel forelock tufts */}
          <path
            d="M 47 13 C 52 12, 57 16, 55 22 C 51 20, 48 18, 47 13 Z"
            fill="#F5A9C4"
          />
          <path
            d="M 42 15 C 46 15, 49 19, 46 24 C 43 22, 41 19, 42 15 Z"
            fill="#A5D8F3"
          />

          {/* Happy closed eye, lashes, rosy cheek, and gentle smile */}
          <path
            d="M 52 24.5 Q 55.2 21.8 58.2 24.5"
            fill="none"
            stroke="#4A3563"
            strokeWidth={1.35}
            strokeLinecap="round"
          />
          <line
            x1={57.8}
            y1={23.8}
            x2={59.6}
            y2={22.8}
            stroke="#4A3563"
            strokeWidth={1}
            strokeLinecap="round"
          />
          <ellipse cx={56.5} cy={28.6} rx={3.2} ry={2} fill="#F6B4C8" />
          <circle cx={65.5} cy={30.2} r={1.1} fill="#C4B0D9" />
          <path
            d="M 61.5 34.8 Q 64.5 36.2 66.8 34.4"
            fill="none"
            stroke="#4A3563"
            strokeWidth={1.1}
            strokeLinecap="round"
          />
        </g>
      </g>
    );
  }

  if (themeId === 'butterfly-garden') {
    const bfX = safeRight - 72;
    const bfY = headerTopY + 30;
    const leftFlowerX = safeRight - 124;
    const leftFlowerY = headerTopY + 36;
    const rightFlowerX = safeRight - 26;
    const rightFlowerY = headerTopY + 42;

    return (
      <g>
        <rect
          x={safeLeft}
          y={headerTopY}
          width={usableWidth}
          height={headerHeight}
          rx={10}
          fill="#D4788E"
        />

        {/* Title & Subtitle */}
        <text
          x={safeLeft + 20}
          y={headerTopY + 30}
          fill="#FFFFFF"
          fontFamily={PDF_SANS_FONT}
          fontSize={19}
          fontWeight={700}
          dominantBaseline="alphabetic"
        >
          Name &amp; Word Tracing
        </text>
        <text
          x={safeLeft + 20}
          y={headerTopY + 48}
          fill="#FCE8EE"
          fontFamily={PDF_SANS_FONT}
          fontSize={9.5}
          fontWeight={400}
          dominantBaseline="alphabetic"
        >
          {subtitleText}
        </text>

        {/* Subtle petal & pollen dots */}
        <circle cx={safeRight - 144} cy={headerTopY + 20} r={2} fill="#FCE5EC" />
        <circle cx={safeRight - 108} cy={headerTopY + 15} r={1.8} fill="#F7C97E" />
        <circle cx={safeRight - 36} cy={headerTopY + 16} r={2} fill="#FCE5EC" />
        <circle cx={safeRight - 18} cy={headerTopY + 24} r={1.6} fill="#9BD0B7" />

        {/* Left Flat-Vector Garden Blossom */}
        <g transform={`translate(${leftFlowerX}, ${leftFlowerY})`}>
          <line
            x1={0}
            y1={6}
            x2={0}
            y2={20}
            stroke="#9BD0B7"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <ellipse
            cx={-6}
            cy={14}
            rx={5.5}
            ry={2.6}
            transform="rotate(-28 -6 14)"
            fill="#9BD0B7"
          />
          <ellipse
            cx={6}
            cy={15}
            rx={5.5}
            ry={2.6}
            transform="rotate(28 6 15)"
            fill="#9BD0B7"
          />
          <circle cx={0} cy={-5.4} r={4.2} fill="#FFF5F7" />
          <circle cx={5.1} cy={-1.7} r={4.2} fill="#FFF5F7" />
          <circle cx={3.2} cy={4.4} r={4.2} fill="#FFF5F7" />
          <circle cx={-3.2} cy={4.4} r={4.2} fill="#FFF5F7" />
          <circle cx={-5.1} cy={-1.7} r={4.2} fill="#FFF5F7" />
          <circle cx={0} cy={0} r={3.5} fill="#F4C452" />
        </g>

        {/* Right Mini Garden Blossom */}
        <g transform={`translate(${rightFlowerX}, ${rightFlowerY})`}>
          <line
            x1={0}
            y1={4}
            x2={0}
            y2={15}
            stroke="#9BD0B7"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <ellipse
            cx={-4.8}
            cy={10.5}
            rx={4.5}
            ry={2.1}
            transform="rotate(-25 -4.8 10.5)"
            fill="#9BD0B7"
          />
          <circle cx={0} cy={-4.4} r={3.4} fill="#FFF5F7" />
          <circle cx={4.2} cy={-1.4} r={3.4} fill="#FFF5F7" />
          <circle cx={2.6} cy={3.6} r={3.4} fill="#FFF5F7" />
          <circle cx={-2.6} cy={3.6} r={3.4} fill="#FFF5F7" />
          <circle cx={-4.2} cy={-1.4} r={3.4} fill="#FFF5F7" />
          <circle cx={0} cy={0} r={2.8} fill="#F4C452" />
        </g>

        {/* Flat-Vector Butterfly */}
        <g transform={`translate(${bfX}, ${bfY}) rotate(-10)`}>
          {/* Upper Wings */}
          <path
            d="M -2 -2 C -14 -20, -32 -16, -30 -3 C -28 6, -15 7, -2 2 Z"
            fill="#FAD4DF"
          />
          <path
            d="M 2 -2 C 14 -20, 32 -16, 30 -3 C 28 6, 15 7, 2 2 Z"
            fill="#FAD4DF"
          />
          <ellipse
            cx={-15.5}
            cy={-4.8}
            rx={7}
            ry={4.6}
            transform="rotate(-18 -15.5 -4.8)"
            fill="#F7C97E"
          />
          <ellipse
            cx={15.5}
            cy={-4.8}
            rx={7}
            ry={4.6}
            transform="rotate(18 15.5 -4.8)"
            fill="#F7C97E"
          />
          <circle cx={-22.5} cy={-6.5} r={2} fill="#FFF7F9" />
          <circle cx={22.5} cy={-6.5} r={2} fill="#FFF7F9" />

          {/* Lower Wings */}
          <path
            d="M -2 3 C -15 5, -24 14, -18 21 C -12 25, -4 18, -1.5 9 Z"
            fill="#FCE5EC"
          />
          <path
            d="M 2 3 C 15 5, 24 14, 18 21 C 12 25, 4 18, 1.5 9 Z"
            fill="#FCE5EC"
          />
          <circle cx={-12.5} cy={13.5} r={2.2} fill="#E397AA" />
          <circle cx={12.5} cy={13.5} r={2.2} fill="#E397AA" />

          {/* Slender Body, Head & Antennae */}
          <rect x={-2.3} y={-8} width={4.6} height={22} rx={2.3} fill="#5B2C3B" />
          <circle cx={0} cy={-10} r={2.9} fill="#5B2C3B" />
          <path
            d="M -1.5 -12 Q -6 -19 -10 -17.5"
            fill="none"
            stroke="#5B2C3B"
            strokeWidth={1.15}
            strokeLinecap="round"
          />
          <circle cx={-10.2} cy={-17.4} r={1.3} fill="#F4C452" />
          <path
            d="M 1.5 -12 Q 6 -19 10 -17.5"
            fill="none"
            stroke="#5B2C3B"
            strokeWidth={1.15}
            strokeLinecap="round"
          />
          <circle cx={10.2} cy={-17.4} r={1.3} fill="#F4C452" />
        </g>
      </g>
    );
  }

  // space-explorer
  const rocketX = safeRight - 56;
  const rocketY = headerTopY + 32;
  const planetX = safeRight - 116;
  const planetY = headerTopY + 38;

  return (
    <g>
      <rect
        x={safeLeft}
        y={headerTopY}
        width={usableWidth}
        height={headerHeight}
        rx={10}
        fill="#1B2B4B"
      />

      {/* Title & Subtitle */}
      <text
        x={safeLeft + 20}
        y={headerTopY + 30}
        fill="#FFFFFF"
        fontFamily={PDF_SANS_FONT}
        fontSize={19}
        fontWeight={700}
        dominantBaseline="alphabetic"
      >
        Name &amp; Word Tracing
      </text>
      <text
        x={safeLeft + 20}
        y={headerTopY + 48}
        fill="#B9CAE6"
        fontFamily={PDF_SANS_FONT}
        fontSize={9.5}
        fontWeight={400}
        dominantBaseline="alphabetic"
      >
        {subtitleText}
      </text>

      {/* Geometric stars & starfield dots */}
      <path
        d={`M ${safeRight - 154} ${headerTopY + 14} L ${safeRight - 152.5} ${headerTopY + 18.5} L ${safeRight - 148} ${headerTopY + 20} L ${safeRight - 152.5} ${headerTopY + 21.5} L ${safeRight - 154} ${headerTopY + 26} L ${safeRight - 155.5} ${headerTopY + 21.5} L ${safeRight - 160} ${headerTopY + 20} L ${safeRight - 155.5} ${headerTopY + 18.5} Z`}
        fill="#F4C152"
      />
      <path
        d={`M ${safeRight - 22} ${headerTopY + 14} L ${safeRight - 21} ${headerTopY + 17} L ${safeRight - 18} ${headerTopY + 18} L ${safeRight - 21} ${headerTopY + 19} L ${safeRight - 22} ${headerTopY + 22} L ${safeRight - 23} ${headerTopY + 19} L ${safeRight - 26} ${headerTopY + 18} L ${safeRight - 23} ${headerTopY + 17} Z`}
        fill="#F4C152"
      />
      <circle cx={safeRight - 140} cy={headerTopY + 48} r={1.6} fill="#93C5FD" />
      <circle cx={safeRight - 94} cy={headerTopY + 16} r={1.8} fill="#F4C152" />
      <circle cx={safeRight - 84} cy={headerTopY + 50} r={1.4} fill="#CBD5E1" />
      <circle cx={safeRight - 26} cy={headerTopY + 48} r={1.8} fill="#93C5FD" />

      {/* Ringed planet */}
      <g transform={`translate(${planetX}, ${planetY})`}>
        <ellipse
          cx={0}
          cy={0}
          rx={16}
          ry={4.8}
          transform="rotate(-22)"
          fill="none"
          stroke="#F4C152"
          strokeWidth={2}
        />
        <circle cx={0} cy={0} r={9} fill="#60A5FA" />
        <path
          d="M -14.8 6 A 16 4.8 -22 0 0 14.8 -6"
          fill="none"
          stroke="#F4C152"
          strokeWidth={2}
          strokeLinecap="round"
        />
      </g>

      {/* Flat-vector rocket */}
      <g transform={`translate(${rocketX}, ${rocketY}) rotate(35)`}>
        {/* Thruster flame */}
        <path d="M -4 14 L 0 24 L 4 14 Z" fill="#F4C152" />
        <path d="M -2 14 L 0 20 L 2 14 Z" fill="#F97316" />

        {/* Side fins */}
        <path d="M -8 5 L -14 14 L -6 12 Z" fill="#E86B58" />
        <path d="M 8 5 L 14 14 L 6 12 Z" fill="#E86B58" />

        {/* Fuselage */}
        <path
          d="M 0 -20 C 7 -13, 9 -4, 7 13 L -7 13 C -9 -4, -7 -13, 0 -20 Z"
          fill="#F8FAFC"
        />

        {/* Nose cone */}
        <path d="M 0 -20 C 4 -16, 6 -11, 6.7 -7 L -6.7 -7 C -6 -11, -4 -16, 0 -20 Z" fill="#E86B58" />

        {/* Nozzle */}
        <rect x={-5} y={12} width={10} height={3} rx={1} fill="#94A3B8" />

        {/* Porthole window */}
        <circle cx={0} cy={1} r={4.2} fill="#1B2B4B" />
        <circle cx={0} cy={1} r={2.8} fill="#7DD3FC" />
      </g>
    </g>
  );
}

export interface TracingWorksheetCanvasProps {
  words: string[];
  letterCase: LetterCaseMode;
  lineHeight: LineHeightPt;
  tracingStyle: TracingStyle;
  showStartingDots: boolean;
  showNameDateHeader: boolean;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function TracingWorksheetCanvas({
  words,
  letterCase,
  lineHeight,
  tracingStyle,
  showStartingDots,
  showNameDateHeader,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: TracingWorksheetCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const lineOption =
    LINE_HEIGHT_OPTIONS.find((opt) => opt.value === lineHeight) ??
    LINE_HEIGHT_OPTIONS[1];

  const geometry = computeTracingSheetGeometry({
    paper,
    themeId,
    words,
    letterCase,
    lineHeight,
    tracingStyle,
    showStartingDots,
    showNameDateHeader,
  });

  const { widthPt, heightPt } = paper;
  const centerX = widthPt / 2;
  const footerY = heightPt - 18;
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  const subtitleText = `${lineOption.grade} (${lineHeight} pt) · Trace carefully, then write on your own`;

  const nameLabelX = geometry.safeLeft;
  const nameLineStartX = geometry.safeLeft + 42;
  const nameLineEndX = geometry.safeLeft + Math.round(geometry.usableWidth * 0.62);
  const dateLabelX = nameLineEndX + 20;
  const dateLineStartX = dateLabelX + 34;
  const dateLineEndX = geometry.safeRight;

  return (
    <div
      key={paper.id}
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`Custom Name and Word Tracing Worksheet - ${paper.shortLabel} - ${activeTheme.name}`}
      >
        {/* Full-bleed flat background */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

        {/* Theme Header & Flat-Vector Artwork */}
        <WorksheetThemeHeader
          themeId={themeId}
          safeLeft={geometry.safeLeft}
          safeRight={geometry.safeRight}
          usableWidth={geometry.usableWidth}
          headerTopY={geometry.headerTopY}
          headerHeight={geometry.headerHeight}
          subtitleText={subtitleText}
        />

        {/* Optional Name & Date Header */}
        {geometry.nameDateBaselineY !== null ? (
          <g>
            <text
              x={nameLabelX}
              y={geometry.nameDateBaselineY}
              fill={palette.nameDateLabel}
              fontFamily={PDF_SANS_FONT}
              fontSize={11}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              Name:
            </text>
            <line
              x1={nameLineStartX}
              y1={geometry.nameDateBaselineY + 2}
              x2={nameLineEndX}
              y2={geometry.nameDateBaselineY + 2}
              stroke={palette.nameDateLine}
              strokeWidth={0.9}
            />

            <text
              x={dateLabelX}
              y={geometry.nameDateBaselineY}
              fill={palette.nameDateLabel}
              fontFamily={PDF_SANS_FONT}
              fontSize={11}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              Date:
            </text>
            <line
              x1={dateLineStartX}
              y1={geometry.nameDateBaselineY + 2}
              x2={dateLineEndX}
              y2={geometry.nameDateBaselineY + 2}
              stroke={palette.nameDateLine}
              strokeWidth={0.9}
            />
          </g>
        ) : null}

        {/* Dynamic Primary Handwriting Rows (Zero Overflow within y: 36 .. height - 42) */}
        {geometry.rows.map((row) => (
          <g key={row.rowIndex}>
            {/* Top solid guideline */}
            <line
              x1={geometry.safeLeft}
              y1={row.topLineY}
              x2={geometry.safeRight}
              y2={row.topLineY}
              stroke={palette.topLine}
              strokeWidth={0.85}
            />

            {/* Dashed midline */}
            <line
              x1={geometry.safeLeft}
              y1={row.midLineY}
              x2={geometry.safeRight}
              y2={row.midLineY}
              stroke={palette.midLine}
              strokeWidth={0.75}
              strokeDasharray="4,4"
            />

            {/* Solid baseline */}
            <line
              x1={geometry.safeLeft}
              y1={row.baseLineY}
              x2={geometry.safeRight}
              y2={row.baseLineY}
              stroke={palette.baseLine}
              strokeWidth={1.05}
            />

            {/* Repeated Tracing Words & Optional Starting Dots */}
            {row.word && row.renderMode !== 'blank'
              ? row.placements.map((placement, repIdx) => (
                  <g key={`${row.rowIndex}-${repIdx}`}>
                    {showStartingDots ? (
                      <circle
                        cx={placement.dotCx}
                        cy={placement.dotCy}
                        r={row.dotRadiusPt}
                        fill={palette.dotFill}
                      />
                    ) : null}

                    <text
                      x={placement.x}
                      y={row.baseLineY}
                      fontFamily={PDF_SANS_FONT}
                      fontSize={row.fontSizePt}
                      fontWeight={400}
                      letterSpacing={row.letterSpacingPt}
                      dominantBaseline="alphabetic"
                      fill={row.renderMode === 'dashed' ? 'none' : '#d1d5db'}
                      stroke={row.renderMode === 'dashed' ? '#9ca3af' : 'none'}
                      strokeWidth={row.renderMode === 'dashed' ? 0.9 : undefined}
                      strokeDasharray={row.renderMode === 'dashed' ? '3,2' : undefined}
                    >
                      {row.word}
                    </text>
                  </g>
                ))
              : null}
          </g>
        ))}

        {/* Clean Non-Intrusive Footer & Conditional Free-Tier Watermark */}
        <text
          x={geometry.safeLeft}
          y={footerY}
          fill={palette.footerMuted}
          fontFamily={PDF_SANS_FONT}
          fontSize={8}
          fontWeight={400}
          dominantBaseline="alphabetic"
        >
          {`${paper.shortLabel} · ${lineOption.grade} ${lineHeight} pt`}
        </text>

        {showFreeWatermark ? (
          <text
            x={centerX}
            y={footerY}
            fill="#94A3B8"
            fontFamily={PDF_SANS_FONT}
            fontSize={8}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}

        <text
          x={geometry.safeRight}
          y={footerY}
          fill={palette.footerMuted}
          fontFamily={PDF_SANS_FONT}
          fontSize={8}
          fontWeight={400}
          textAnchor="end"
          dominantBaseline="alphabetic"
        >
          {`${geometry.tracedRowCount} traced · ${geometry.blankRowCount} blank rows`}
        </text>
      </svg>
    </div>
  );
}
