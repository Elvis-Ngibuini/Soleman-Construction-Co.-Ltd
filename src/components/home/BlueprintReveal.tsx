"use client";

import Image from 'next/image';
import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

type BlueprintRevealProps = {
  blueprintImg: string;
  realImg: string;
};

const BlueprintReveal = ({ blueprintImg, realImg }: BlueprintRevealProps) => {
  const [sliderPosition, setSliderPosition] = useState(50);

  return (
    <div className="relative w-full h-full group select-none">
      <Image
        src={realImg}
        alt="Finished construction project"
        fill
        className="object-cover"
        priority
        data-ai-hint="modern house"
      />

      <div
        className="absolute top-0 left-0 h-full w-full overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
      >
        <Image
          src={blueprintImg}
          alt="Architectural blueprint"
          fill
          className="object-cover"
          priority
          data-ai-hint="blueprint architectural"
        />
      </div>

      <div
        className="absolute top-0 h-full w-1 bg-accent/70 pointer-events-none"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-12 w-12 flex items-center justify-center bg-accent rounded-full text-accent-foreground shadow-lg cursor-ew-resize">
          <MoveHorizontal className="w-6 h-6" />
        </div>
      </div>

      <input
        type="range"
        min="0"
        max="100"
        value={sliderPosition}
        onChange={(e) => setSliderPosition(Number(e.target.value))}
        aria-label="Image comparison slider"
        className="absolute top-0 left-0 w-full h-full m-0 p-0 opacity-0 cursor-ew-resize z-10"
      />
    </div>
  );
};

export default BlueprintReveal;
