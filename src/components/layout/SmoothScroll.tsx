"use client";

import { useEffect } from "react";
import { startSmoothScroll } from "@/lib/smoothScroll";

/* Eases mouse-wheel scrolling across the page. Renders nothing. */
export default function SmoothScroll() {
  useEffect(() => startSmoothScroll(20), []);
  return null;
}
