/** Parses ?limit&offset&search&status&startDate&endDate for admin list endpoints; null when no limit (legacy full-list mode). */
export function pageParams(req: Request) {
  const { searchParams } = new URL(req.url);
  const limitParam = searchParams.get("limit");
  if (!limitParam) return null;
  return {
    limit: Math.min(Math.max(Number(limitParam) || 10, 1), 1000),
    offset: Math.max(Number(searchParams.get("offset")) || 0, 0),
    search: (searchParams.get("search") || "").trim(),
    status: searchParams.get("status") || "all",
    startDate: (searchParams.get("startDate") || "").trim(),
    endDate: (searchParams.get("endDate") || "").trim(),
  };
}
