/** Parses ?limit&offset&search&status for admin list endpoints; null when no limit (legacy full-list mode). */
export function pageParams(req: Request) {
  const { searchParams } = new URL(req.url);
  const limitParam = searchParams.get("limit");
  if (!limitParam) return null;
  return {
    limit: Math.min(Math.max(Number(limitParam) || 10, 1), 50),
    offset: Math.max(Number(searchParams.get("offset")) || 0, 0),
    search: (searchParams.get("search") || "").trim(),
    status: searchParams.get("status") || "all",
  };
}
