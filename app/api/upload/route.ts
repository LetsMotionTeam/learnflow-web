import { LEARNER_ORIGIN } from "@/lib/convex-url";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const form = await request.formData();
  const res = await fetch(`${LEARNER_ORIGIN}/api/upload`, { method: "POST", body: form });
  const data = (await res.json().catch(() => ({}))) as { key?: string; error?: string };
  if (!res.ok) {
    return Response.json({ error: data.error || "Upload failed." }, { status: res.status });
  }
  if (!data.key) return Response.json({ error: "Upload did not return a file key." }, { status: 502 });
  const url = `${LEARNER_ORIGIN}/api/file/${data.key.split("/").map(encodeURIComponent).join("/")}`;
  return Response.json({ key: data.key, url });
}
