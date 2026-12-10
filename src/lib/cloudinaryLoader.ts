type LoaderArgs = { src: string; width: number; quality?: number };

/**
 * next/image loader: Cloudinary does the resizing and compression (f_auto
 * picks WebP/AVIF, q_auto picks quality), so images never go through
 * Vercel's optimizer, whose free quota returns 402 once it's used up.
 * Local files in /public are served as they are.
 */
export default function cloudinaryLoader({ src, width, quality }: LoaderArgs): string {
  if (src.includes("res.cloudinary.com/") && src.includes("/upload/")) {
    const q = quality ? `q_${quality}` : "q_auto";
    return src.replace("/upload/", `/upload/f_auto,${q},c_limit,w_${width}/`);
  }
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
