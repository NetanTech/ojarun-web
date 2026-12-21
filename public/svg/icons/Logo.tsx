import React from "react";

export function Logo(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo.png"
      alt=""
      width={128}
      height={82}
      {...props}
      style={{ objectFit: "contain", ...props.style }}
    />
  );
}
