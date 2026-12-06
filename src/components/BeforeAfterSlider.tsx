import { useState } from "react";
import { MoveHorizontal, Sparkles } from "lucide-react";

interface BeforeAfterSliderProps {
  beforeImg: string;
  afterImg: string;
  beforeAlt: string;
  afterAlt: string;
  caption: string;
}

export function BeforeAfterSlider({
  beforeImg,
  afterImg,
  beforeAlt,
  afterAlt,
  caption,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);
  const [beforeError, setBeforeError] = useState(false);
  const [afterError, setAfterError] = useState(false);

  return (
    <div>
      <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[10px] border border-[#DCE6F2] bg-slate-100 select-none">
        {afterError ? (
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-white flex flex-col items-center justify-center text-[#0B2545] p-6 text-center">
            <Sparkles className="w-8 h-8 text-[#1D4ED8] mb-2" />
            <span className="font-display font-semibold text-sm">After Cleaning</span>
          </div>
        ) : (
          <img
            src={afterImg}
            alt={afterAlt}
            referrerPolicy="no-referrer"
            onError={() => setAfterError(true)}
            className="absolute inset-0 w-full h-full object-cover block"
          />
        )}

        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          {beforeError ? (
            <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 flex flex-col items-center justify-center text-slate-700 p-6 text-center">
              <span className="font-display font-semibold text-sm">Before Cleaning</span>
            </div>
          ) : (
            <img
              src={beforeImg}
              alt={beforeAlt}
              referrerPolicy="no-referrer"
              onError={() => setBeforeError(true)}
              className="w-full h-full object-cover block"
            />
          )}
        </div>

        <span className="pointer-events-none absolute top-2.5 left-2.5 bg-[#0B2545]/85 text-white text-[0.8rem] font-semibold px-2.5 py-[3px] rounded">
          Before
        </span>
        <span className="pointer-events-none absolute top-2.5 right-2.5 bg-[#1D4ED8]/90 text-white text-[0.8rem] font-semibold px-2.5 py-[3px] rounded">
          After
        </span>

        <div
          className="pointer-events-none absolute inset-y-0 w-[3px] bg-white shadow-[0_0_6px_rgba(0,0,0,0.4)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-[38px] h-[38px] rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.4)] grid place-items-center text-[#0B2545]">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          value={position}
          aria-label={`Drag to compare before and after: ${caption}`}
          onChange={(e) => setPosition(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize m-0 p-0"
        />
      </div>
      <p className="mt-2.5 mb-0 text-[0.92rem] text-slate-600">{caption}</p>
    </div>
  );
}
