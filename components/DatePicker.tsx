"use client";

import { useEffect, useRef } from "react";

import "@sajanm/nepali-date-picker/dist/nepali.datepicker.v5.0.6.min.js";
import "@sajanm/nepali-date-picker/dist/nepali.datepicker.v5.0.6.min.css";

interface NepaliDatepickerProps {
  name: string;
  required?: boolean;
}

const GAP = 4;
const EDGE = 8;

// The library measures the input wrongly inside a dialog, so place its
// calendar ourselves: under the input, or above it when there is no room below
const placeCalendar = (input: HTMLInputElement) => {
  const calendar = Array.from(
    document.querySelectorAll<HTMLElement>(".ndp-container"),
  ).at(-1);
  if (!calendar) return;

  const box = input.getBoundingClientRect();
  const { offsetHeight: height, offsetWidth: width } = calendar;
  const fitsBelow = box.bottom + GAP + height <= window.innerHeight - EDGE;
  const fitsAbove = box.top - GAP - height >= EDGE;

  let top = box.bottom + GAP;
  if (!fitsBelow) {
    top = fitsAbove
      ? box.top - GAP - height
      : Math.max(EDGE, window.innerHeight - EDGE - height);
  }
  const left = Math.min(box.left, window.innerWidth - EDGE - width);

  calendar.style.top = `${top}px`;
  calendar.style.left = `${Math.max(EDGE, left)}px`;
};

function NepaliDatepicker({ name, required = false }: NepaliDatepickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (inputRef.current && !initializedRef.current) {
      // @ts-ignore
      inputRef.current.NepaliDatePicker({
        dateFormat: "YYYY-MM-DD",
        language: "english",
      });

      initializedRef.current = true;
    }

    // Added after the library's own focus handler, so the calendar exists by now
    const input = inputRef.current;
    if (!input) return;
    const place = () => placeCalendar(input);
    const handleResize = () => {
      if (document.activeElement === input) place();
    };
    input.addEventListener("focus", place);
    window.addEventListener("resize", handleResize);
    return () => {
      input.removeEventListener("focus", place);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <input
      ref={inputRef}
      type="text"
      name={name}
      id="nepali-datepicker"
      required={required}
      placeholder="Select Nepali Date"
      className="field-control"
      autoComplete="off"
    />
  );
}

export default NepaliDatepicker;
