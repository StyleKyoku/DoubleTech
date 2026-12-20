import { useState, useEffect, useCallback } from "react";

export function usePagination(fetchPage, pageSize = 9) {
  const [currentPage, setCurrentPage] = useState(1);
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const totalPages = Math.ceil(totalCount / pageSize);

  const changePage = (page) => {
    if (page >= 1 && Number.isInteger(page) && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const resetPage = useCallback(() => {
    setCurrentPage(1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchPage(currentPage, pageSize, controller.signal);
        if (controller.signal.aborted) return;
        setItems(data.results);
        setTotalCount(data.count);
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.message || "Failed to fetch data");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      controller.abort();
    };
  }, [currentPage, pageSize, fetchPage]);

  return {
    currentPage,
    items,
    loading,
    error,
    totalCount,
    totalPages,
    changePage,
    resetPage,
  };
}
