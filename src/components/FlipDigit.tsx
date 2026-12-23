import React, { useState, useEffect, useRef } from 'react';

interface SingleDigitRollerProps {
  digit: string;
}

const SingleDigitRoller: React.FC<SingleDigitRollerProps> = ({ digit }) => {
  const [current, setCurrent] = useState(digit);
  const [prev, setPrev] = useState<string | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const prevRef = useRef(digit);

  useEffect(() => {
    if (prevRef.current !== digit) {
      setPrev(prevRef.current);
      setCurrent(digit);
      setIsRolling(true);
      prevRef.current = digit;

      const timer = setTimeout(() => {
        setIsRolling(false);
        setPrev(null);
      }, 400);

      return () => clearTimeout(timer);
    }
  }, [digit]);

  return (
    <div className="relative h-[1.35em] w-[.53em] flex items-center justify-center overflow-hidden">
      {/* Outgoing previous digit sliding down out */}
      {isRolling && prev !== null && (
        <span
          key={`prev-${prev}`}
          className="absolute inset-0 flex items-center justify-center select-none pointer-events-none"
          style={{ animation: 'rollerSlideDownOut 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
        >
          {prev}
        </span>
      )}

      {/* Incoming current digit sliding down in */}
      <span
        key={`curr-${current}`}
        className={`flex items-center justify-center select-none ${
          isRolling ? 'pointer-events-none' : ''
        }`}
        style={
          isRolling
            ? { animation: 'rollerSlideDownIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) forwards' }
            : undefined
        }
      >
        {current}
      </span>
    </div>
  );
};

interface FlipDigitProps {
  value: number;
  label: string;
}

export const FlipDigit: React.FC<FlipDigitProps> = ({ value, label }) => {
  const formatted = String(value).padStart(2, '0');

  return (
    <div className="countdown-tile">
      <div className="countdown-value flex items-center justify-center" aria-hidden="true">
        {Array.from(formatted, (digit, index) => (
          <SingleDigitRoller key={formatted.length - index} digit={digit} />
        ))}
      </div>

      <div className="text-xs uppercase tracking-widest text-champagne-muted font-sans mt-1 font-medium">
        <span className="sr-only">{formatted} </span>{label}
      </div>
    </div>
  );
};
