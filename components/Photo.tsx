"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/** next/image that leaves the beige tile (not a broken icon) if the file fails. */
export function Photo({ className = "", alt, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);
  return <Image {...props} alt={alt} fill className={`object-cover ${failed ? "opacity-0" : ""} ${className}`} onError={() => setFailed(true)} />;
}
