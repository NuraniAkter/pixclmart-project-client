import HomeContent from "@/components/home-content";
import type { HomeData } from "@/lib/types";

// Render the homepage on the server with the marketplace data embedded in the
// HTML, and let Vercel cache it as ISR. Visitors get the full page instantly
// instead of waiting on the client-side API request (and serverless cold start).
export const revalidate = 60;

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:5000/api/v1";

async function getInitialHome(): Promise<HomeData | null> {
  try {
    const res = await fetch(`${API_BASE}/home`, {
      next: { revalidate: 60 },
      headers: { accept: "application/json" },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { success?: boolean; data?: HomeData };
    return json.success && json.data ? json.data : null;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const initialData = await getInitialHome();
  return <HomeContent initialData={initialData} />;
}
