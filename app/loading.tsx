import { PixelLoader } from "@/components/pixel-loader";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <PixelLoader label="Loading PixelMart..." />
    </div>
  );
}
