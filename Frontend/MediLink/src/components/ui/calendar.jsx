"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "./utils";

export function Calendar({ selected, onSelect }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const days = [];
  for (let i = 1; i <= lastDay.getDate(); i++) {
    days.push(new Date(year, month, i));
  }

  const padding = firstDay.getDay();
  const total = Math.ceil((padding + days.length) / 7) * 7;

  const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  return (
    <div className="w-[320px] rounded-xl border border-gray-200 bg-white shadow-lg p-4">
      <div className="flex justify-between items-center mb-3">
        <button
          onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
          className="p-2 rounded-full hover:bg-gray-100 transition"
        >
          <ChevronLeft className="w-5 h-5 text-[#00BFA6]" />
        </button>
        <h2 className="text-lg font-semibold text-gray-800">
          {currentMonth.toLocaleString("default", { month: "long" })} {year}
        </h2>
        <button
          onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
          className="p-2 rounded-full hover:bg-gray-100 transition"
        >
          <ChevronRight className="w-5 h-5 text-[#00BFA6]" />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center text-sm font-medium text-gray-500 border-b pb-1 mb-1">
        {weekDays.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 text-center gap-y-1">
        {Array.from({ length: total }).map((_, i) => {
          const date = i - padding + 1;
          const inMonth = date > 0 && date <= days.length;
          const current = inMonth ? new Date(year, month, date) : null;

          const isPast = current && current < today;
          const isSelected =
            selected && current?.toDateString() === selected?.toDateString();

          return (
            <div
              key={i}
              className={cn(
                "h-9 w-9 mx-auto flex items-center justify-center rounded-md text-sm transition",
                inMonth
                  ? isPast
                    ? "text-gray-300 cursor-not-allowed"
                    : "text-gray-700 hover:bg-[#E0F7F5] hover:text-[#00BFA6] cursor-pointer"
                  : "text-transparent",
                isSelected &&
                  "bg-gradient-to-r from-[#00BFA6] to-[#2196F3] text-white font-semibold shadow-md"
              )}
              onClick={() => inMonth && !isPast && onSelect?.(current)}
            >
              {inMonth ? date : ""}
            </div>
          );
        })}
      </div>
    </div>
  );
}
