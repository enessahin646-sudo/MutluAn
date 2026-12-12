
"use client";

import { useEffect, useState } from "react";

type Props = {
  date: string;
};

export default function Countdown({ date }: Props) {
  const [remaining, setRemaining] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculate = () => {
      const difference = new Date(date).getTime() - Date.now();
      const time = Math.max(0, difference);

      setRemaining({
        days: Math.floor(time / (1000 * 60 * 60 * 24)),
        hours: Math.floor((time / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((time / (1000 * 60)) % 60),
        seconds: Math.floor((time / 1000) % 60),
      });
    };

    calculate();
    const timer = setInterval(calculate, 1000);

    return () => clearInterval(timer);
  }, [date]);

  const items = [
    { label: "GÜN", value: remaining.days },
    { label: "SAAT", value: remaining.hours },
    { label: "DAKİKA", value: remaining.minutes },
    { label: "SANİYE", value: remaining.seconds },
  ];

  return (
    <div className="my-8">
      <p className="mb-4 text-xs tracking-[0.3em] text-[#a58b69]">
        MUTLU GÜNE KALAN ZAMAN
      </p>

      <div className="grid grid-cols-4 gap-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#d8c9b5] bg-[#f7f3ed] p-3"
          >
            <div className="text-2xl font-serif text-[#38332e]">
              {String(item.value).padStart(2, "0")}
            </div>
            <div className="mt-1 text-[9px] tracking-widest text-[#a58b69]">
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
