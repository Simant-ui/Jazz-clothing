"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface Options {
  endpoint: string;
  enabled: boolean;
  search?: string;
  /** Extra query params (e.g. { status: "pending" }); a change reloads from page one. */
  filters?: Record<string, string>;
  pageSize?: number;
}

/** Server-side search + offset pagination for admin tables (pairs with DataTable infinite scroll). */
export function useServerTable<T>({ endpoint, enabled, search = "", filters = {}, pageSize = 10 }: Options) {
  const [rows, setRows] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [debounced, setDebounced] = useState(search);
  const [reloadKey, setReloadKey] = useState(0);
  const generation = useRef(0);
  const filtersKey = JSON.stringify(filters);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchPage = useCallback(
    async (offset: number) => {
      const params = new URLSearchParams({
        limit: String(pageSize),
        offset: String(offset),
        search: debounced,
        ...JSON.parse(filtersKey),
      });
      const res = await fetch(`${endpoint}?${params}`);
      if (!res.ok) {
        let message = `Failed to load data (${res.status})`;
        try {
          const err = await res.json();
          if (err?.error) message = err.error;
        } catch {
          // ignore non-JSON error body
        }
        throw new Error(message);
      }
      return res.json();
    },
    [endpoint, pageSize, debounced, filtersKey]
  );

  useEffect(() => {
    if (!enabled) return;
    const gen = ++generation.current;
    setLoading(true);
    fetchPage(0)
      .then((data) => {
        if (gen !== generation.current) return;
        setRows(data.items);
        setTotal(data.total);
        setHasMore(data.hasMore);
      })
      .catch((e) => console.warn("[useServerTable]", endpoint, e instanceof Error ? e.message : e))
      .finally(() => {
        if (gen === generation.current) setLoading(false);
      });
  }, [enabled, fetchPage, reloadKey]);

  const loadMore = useCallback(async () => {
    if (loading) return;
    const gen = generation.current;
    setLoading(true);
    try {
      const data = await fetchPage(rows.length);
      if (gen !== generation.current) return;
      setRows((prev) => [...prev, ...data.items]);
      setTotal(data.total);
      setHasMore(data.hasMore);
    } catch (e) {
      console.warn("[useServerTable]", endpoint, e instanceof Error ? e.message : e);
    } finally {
      if (gen === generation.current) setLoading(false);
    }
  }, [loading, fetchPage, rows.length]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return { rows, setRows, total, hasMore, loading, loadMore, reload, search: debounced };
}
