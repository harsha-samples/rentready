"use client";

import Image from "next/image";

export function HeroIllustration({ style }: { style?: React.CSSProperties }) {
  return (
    <div style={{ position: "relative", display: "inline-block", lineHeight: 0, ...style }}>
      <Image
        src="/hero-illustration.png"
        alt="Real estate team illustration"
        width={277}
        height={190}
        quality={100}
        style={{ display: "block", objectFit: "contain", imageRendering: "auto" }}
        priority
        unoptimized
      />
    </div>
  );
}
