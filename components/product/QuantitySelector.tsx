"use client";

import {Minus, Plus} from "lucide-react";
import {Button} from "@/components/ui/button";
import {cn} from "@/lib/utils";

type QuantitySelectorProps = {
  value: number;
  onChange: (nextValue: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  className?: string;
  labels: {
    quantity: string;
    decrease: string;
    increase: string;
  };
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 20,
  disabled,
  className,
  labels,
}: QuantitySelectorProps) {
  const safeValue = clamp(Number.isFinite(value) ? value : min, min, max);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-2xl border border-violet-200 bg-violet-50/50 p-1.5",
        className,
      )}
      aria-label={labels.quantity}
    >
      <Button
        type="button"
        size="icon"
        variant="ghost"
        disabled={disabled || safeValue <= min}
        onClick={() => onChange(clamp(safeValue - 1, min, max))}
        aria-label={labels.decrease}
        className="h-9 w-9 rounded-xl"
      >
        <Minus className="h-4 w-4" />
      </Button>

      <span className="min-w-10 text-center text-base font-semibold text-zinc-900">{safeValue}</span>

      <Button
        type="button"
        size="icon"
        variant="ghost"
        disabled={disabled || safeValue >= max}
        onClick={() => onChange(clamp(safeValue + 1, min, max))}
        aria-label={labels.increase}
        className="h-9 w-9 rounded-xl"
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
