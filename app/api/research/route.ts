import { NextRequest, NextResponse } from "next/server";
import { fetchAndExtract } from "@/lib/ai/extract-listing";

export async function POST(req: NextRequest): Promise<NextResponse> {
  let url: string;
  try {
    const body = await req.json();
    url = typeof body?.url === "string" ? body.url.trim() : "";
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!url || !url.startsWith("http")) {
    return NextResponse.json({ error: "A valid URL is required" }, { status: 400 });
  }

  // Basic domain allowlist — only well-known listing sites
  const allowed = [
    "zillow.com", "redfin.com", "apartments.com", "trulia.com",
    "realtor.com", "craigslist.org", "hotpads.com", "rentals.com",
    "zumper.com", "padmapper.com", "offcampushousing.rutgers.edu",
    "coldwellbankerhomes.com", "compass.com", "streeteasy.com",
    "rentberry.com", "avail.co", "mynd.co"
  ];

  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    const isAllowed = allowed.some((d) => hostname === d || hostname.endsWith("." + d));
    if (!isAllowed) {
      return NextResponse.json(
        { error: "Only well-known rental listing sites are supported." },
        { status: 422 }
      );
    }
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  try {
    const result = await fetchAndExtract(url);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        fetchStatus: "failed",
        fetchError: err instanceof Error ? err.message : "Research failed",
        listing: null,
        extractionStatus: "skipped",
        rawTextLength: 0,
        sourceUrl: url,
        checkedOn: new Date().toISOString().slice(0, 10),
      },
      { status: 500 }
    );
  }
}
