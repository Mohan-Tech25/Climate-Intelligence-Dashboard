/**
 * hooks/useClimateData.js
 * ------------------------
 * Encapsulates all dashboard data-fetching concerns: parallel loading of
 * summary/cities/insights, auto-refresh on an interval, manual refresh,
 * and unified loading/error state. Keeping this out of the page component
 * is what makes <Dashboard /> a thin composition layer instead of a
 * 300-line God component.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchSummary, fetchCities, fetchInsights } from '../services/api';

const AUTO_REFRESH_MS = 60_000; // 1 minute, per spec

export default function useClimateData() {
  const [summary, setSummary] = useState(null);
  const [cities, setCities] = useState([]);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const isFirstLoad = useRef(true);

  const load = useCallback(async () => {
    if (isFirstLoad.current) setLoading(true);
    else setRefreshing(true);
    setError(null);

    try {
      const [summaryData, citiesData, insightsData] = await Promise.all([
        fetchSummary(),
        fetchCities(),
        fetchInsights(),
      ]);
      setSummary(summaryData);
      setCities(citiesData);
      setInsights(insightsData);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || 'Failed to load climate data');
    } finally {
      setLoading(false);
      setRefreshing(false);
      isFirstLoad.current = false;
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, AUTO_REFRESH_MS);
    return () => clearInterval(interval);
  }, [load]);

  return {
    summary,
    cities,
    insights,
    loading,
    refreshing,
    error,
    lastUpdated,
    refresh: load,
  };
}
