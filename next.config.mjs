const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
export default {
  basePath,
  devIndicators: false,
  ...(process.env.NEXT_PUBLIC_EXPORT === "1"
    ? { output: "export", trailingSlash: true }
    : {}),
  images: { unoptimized: true },
};
