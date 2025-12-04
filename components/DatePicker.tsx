"use client";

interface DatePickerProps {
  selectedHour: number;
  onHourChange: (hour: number) => void;
}

const HOURS = [
  { value: 0, label: "12am" },
  { value: 3, label: "3am" },
  { value: 6, label: "6am" },
  { value: 9, label: "9am" },
  { value: 12, label: "12pm" },
  { value: 15, label: "3pm" },
  { value: 18, label: "6pm" },
  { value: 21, label: "9pm" },
];

export function DatePicker({
  selectedHour,
  onHourChange,
}: DatePickerProps) {
  return (
    <div className="flex justify-center gap-1.5 sm:gap-2 px-2">
      {HOURS.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onHourChange(value)}
          className={`
            px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-medium
            transition-all duration-200 whitespace-nowrap flex-shrink-0
            ${
              selectedHour === value
                ? "bg-white/25 text-white border border-white/40"
                : "bg-transparent text-white/70 border border-white/10 hover:bg-white/15 hover:text-white"
            }
          `}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
