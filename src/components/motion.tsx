"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { startMotion } from "@/lib/motion";

export default function Motion() {
  const pathname = usePathname();
  useEffect(() => startMotion(), [pathname]);
  return null;
}
