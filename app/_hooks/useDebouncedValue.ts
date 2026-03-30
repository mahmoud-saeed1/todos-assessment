"use client";

/*~~~~~~~~$ Imports $~~~~~~~~*/
import { useEffect, useState } from "react";

/*~~~~~~~~$ Hook $~~~~~~~~*/
export function useDebouncedValue<TValue>(
  value: TValue,
  delayInMs: number,
): TValue {
  const [debouncedValue, setDebouncedValue] = useState<TValue>(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayInMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [value, delayInMs]);

  return debouncedValue;
}
