import { memo } from 'react';

// 7-segment display segments: top, top-right, bottom-right, bottom, bottom-left, top-left, middle
const SEGMENTS: Record<string, boolean[]> = {
  '0': [true, true, true, true, true, true, false],
  '1': [false, true, true, false, false, false, false],
  '2': [true, true, false, true, true, false, true],
  '3': [true, true, true, true, false, false, true],
  '4': [false, true, true, false, false, true, true],
  '5': [true, false, true, true, false, true, true],
  '6': [true, false, true, true, true, true, true],
  '7': [true, true, true, false, false, false, false],
  '8': [true, true, true, true, true, true, true],
  '9': [true, true, true, true, false, true, true],
  '-': [false, false, false, false, false, false, true],
};

function SevenSegDigit({ char }: { char: string }) {
  const segs = SEGMENTS[char] || SEGMENTS['0'];
  const on = '#ff0000';
  const off = '#300000';

  return (
    <svg width="13" height="23" viewBox="0 0 13 23" style={{ display: 'block' }}>
      {/* Top */}
      <polygon points="1,1 12,1 10,3 3,3" fill={segs[0] ? on : off} />
      {/* Top-right */}
      <polygon points="12,1 12,11 10,9 10,3" fill={segs[1] ? on : off} />
      {/* Bottom-right */}
      <polygon points="12,12 12,22 10,20 10,14" fill={segs[2] ? on : off} />
      {/* Bottom */}
      <polygon points="1,22 12,22 10,20 3,20" fill={segs[3] ? on : off} />
      {/* Bottom-left */}
      <polygon points="1,12 1,22 3,20 3,14" fill={segs[4] ? on : off} />
      {/* Top-left */}
      <polygon points="1,1 1,11 3,9 3,3" fill={segs[5] ? on : off} />
      {/* Middle */}
      <polygon points="1,11.5 3,10 10,10 12,11.5 10,13 3,13" fill={segs[6] ? on : off} />
    </svg>
  );
}

interface CounterProps {
  value: number;
}

function CounterComponent({ value }: CounterProps) {
  const clamped = Math.max(-99, Math.min(999, value));
  const str = clamped < 0
    ? '-' + Math.abs(clamped).toString().padStart(2, '0')
    : clamped.toString().padStart(3, '0');

  return (
    <div className="xp-counter">
      {str.split('').map((d, i) => (
        <SevenSegDigit key={i} char={d} />
      ))}
    </div>
  );
}

export default memo(CounterComponent);
