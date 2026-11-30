import "server-only";

// Read only the public company list and single-profile HTML on this fixed origin.
const origin = "https://www.yourator.co";
async function readDirectory(path: string, type: string) {
  try {
    const response = await fetch(origin + path, { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(5500) });
    if (!response.ok || !response.headers.get("content-type")?.includes(type)) {
      await response.body?.cancel();
      if (type === "text/html" && [404, 410].includes(response.status)) return "";
      return null;
    }
    const reader = response.body?.getReader();
    if (!reader) return null;
    const chunks: Uint8Array[] = [];
    let bytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.length;
      if (bytes > 1_048_576) { await reader.cancel(); return null; }
      chunks.push(value);
    }
    return Buffer.concat(chunks).toString("utf8");
  } catch { return null; }
}

export async function readEmployerProfile(url: string) {
  const parsed = new URL(url);
  if (parsed.origin !== origin || !/^\/companies\/[\w%.-]+\/?$/.test(parsed.pathname)) return null;
  const html = await readDirectory(parsed.pathname + "?locale=zh-TW", "text/html");
  return html !== null ? { url: origin + parsed.pathname, html } : null;
}

export async function saasEmployerProfiles(round: number) {
  const term = round === 1 ? "tag%5B%5D=SaaS" : "category%5B%5D=SaaS+%2F+%E5%95%86%E5%8B%99%E6%9C%8D%E5%8B%99";
  const raw = await readDirectory("/api/v2/companies?locale=zh-TW&all_companies=true&" + term, "application/json");
  if (!raw) return [];
  try {
    const items: unknown = JSON.parse(raw).companies;
    if (!Array.isArray(items)) return [];
    return items.slice(0, 30).flatMap(item =>
      item?.country?.code === "TW" && typeof item.brand === "string" && typeof item.enName === "string" && /^[\w .-]{1,120}$/.test(item.enName)
        ? [{ name: item.brand, url: origin + "/companies/" + encodeURIComponent(item.enName) }] : []);
  } catch { return []; }
}
