export async function fetchAtsJson(
  url: string,
  provider: string,
  companyName: string,
): Promise<unknown> {
  const response = await fetch(url);
  const isHtml = response.headers.get("content-type")?.includes("text/html");

  if (!response.ok || isHtml) {
    const body = await response.text();
    if (/<title\b[^>]*>[^<]*website access blocked[^<]*<\/title>/i.test(body)) {
      throw new Error(
        `${provider} request for ${companyName} blocked by the network access policy (HTTP ${response.status}). Ask your network administrator to approve access to ${new URL(url).hostname}.`,
      );
    }
    if (!response.ok) {
      throw new Error(`${provider} HTTP ${response.status} for ${companyName}`);
    }
    throw new Error(
      `${provider} returned HTML instead of JSON for ${companyName}; check network access to ${new URL(url).hostname}.`,
    );
  }

  return response.json();
}
