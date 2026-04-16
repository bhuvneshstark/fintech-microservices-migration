"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  ArrowRight,
  GraduationCap,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import HeroSection from "@/components/portal/hero-section";
import SearchSection from "@/components/portal/search-section";
import ResultCard from "@/components/portal/result-card";
import PerformanceCharts from "@/components/portal/performance-charts";
import ResultsTable from "@/components/portal/results-table";
import TopperCard from "@/components/portal/topper-card";
import Footer from "@/components/portal/footer";

interface Student {
  rollNumber: string;
  name: string;
  math: number;
  science: number;
  english: number;
  total: number;
  status: string;
}

interface Stats {
  totalStudents: number;
  avgTotal: number;
  avgMath: number;
  avgScience: number;
  avgEnglish: number;
  highestTotal: number;
  lowestTotal: number;
  statusCount: Record<string, number>;
  topper: Student | null;
}

export default function StudentResultPortal() {
  const [results, setResults] = useState<Student[]>([]);
  const [allResults, setAllResults] = useState<Student[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // Stable ref so we never cause re-renders from callback identity changes
  const fetchRef = useRef<(query: string) => void>();

  fetchRef.current = async (query: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      const res = await fetch(`/api/results?${params.toString()}`);
      const data = await res.json();

      if (!data.success) {
        setError(data.error || "Something went wrong");
        return;
      }

      // Always fetch full dataset for stats/comparison
      if (!query) {
        setAllResults(data.results);
        setStats(data.stats);
      } else {
        // On search, also grab allResults + stats from the same response
        setAllResults(data.results);
        setStats(data.stats);
      }

      setResults(data.results);
    } catch {
      setError("Failed to connect. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      setHasSearched(true);
      fetchRef.current?.(query.trim());
    } else {
      setHasSearched(false);
      setResults([]);
      setStats(null);
      setAllResults([]);
    }
  }, []);

  const getStatusVariant = (status: string) => {
    const s = status.toLowerCase().trim();
    if (s === "good" || s === "excellent" || s === "outstanding")
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800";
    if (s === "mediocre" || s === "average")
      return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800";
    if (s === "poor" || s === "fail")
      return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800";
    return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-gray-200 dark:border-gray-800";
  };

  const getGrade = (total: number) => {
    if (total >= 130) return { grade: "A+", color: "text-emerald-600 dark:text-emerald-400" };
    if (total >= 110) return { grade: "A", color: "text-emerald-500 dark:text-emerald-400" };
    if (total >= 90) return { grade: "B", color: "text-amber-500 dark:text-amber-400" };
    if (total >= 70) return { grade: "C", color: "text-orange-500 dark:text-orange-400" };
    if (total >= 50) return { grade: "D", color: "text-red-500 dark:text-red-400" };
    return { grade: "F", color: "text-red-600 dark:text-red-500" };
  };

  const getSubjectColor = (marks: number) => {
    if (marks >= 40) return "bg-emerald-500";
    if (marks >= 25) return "bg-amber-500";
    return "bg-red-500";
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/30">
      {/* Hero Section */}
      <HeroSection />

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Search Section */}
        <SearchSection onSearch={handleSearch} loading={loading} />

        {/* Error State */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="border-destructive/50 bg-destructive/5">
              <CardContent className="p-6 text-center">
                <p className="text-destructive font-medium">{error}</p>
                <Button
                  variant="outline"
                  className="mt-3"
                  onClick={() => fetchRef.current?.(searchQuery)}
                >
                  Try Again
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Welcome State — shown BEFORE any search */}
        {!hasSearched && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="py-12"
          >
            <Card className="border-dashed border-2 border-border/60 bg-muted/20">
              <CardContent className="p-10 sm:p-16 text-center">
                <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30 flex items-center justify-center mb-6">
                  <GraduationCap className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold mb-3">
                  Search for Student Results
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
                  Enter a <strong>Roll Number</strong> (e.g. 101, 102) or a{" "}
                  <strong>Student Name</strong> (e.g. Ravi, Nupur) in the search box
                  above to view their detailed results and performance analysis.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                  {[
                    { icon: <Search className="h-4 w-4" />, label: "By Roll Number" },
                    { icon: <BookOpen className="h-4 w-4" />, label: "By Name" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/60 text-sm text-muted-foreground border border-border/50"
                    >
                      {item.icon}
                      {item.label}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Search Results */}
        <AnimatePresence mode="wait">
          {/* Single result — detailed card */}
          {hasSearched && !loading && results.length === 1 && (
            <motion.div
              key="single-result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: 0.1 }}
            >
              <ResultCard
                student={results[0]}
                gradeInfo={getGrade(results[0].total)}
                statusVariant={getStatusVariant(results[0].status)}
                getSubjectColor={getSubjectColor}
                allStudents={allResults}
                getGrade={getGrade}
                getStatusVariant={getStatusVariant}
              />
            </motion.div>
          )}

          {/* Multiple results — compact cards */}
          {hasSearched && !loading && results.length > 1 && (
            <motion.div
              key="multi-results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center">
                <p className="text-muted-foreground text-sm">
                  Found {results.length} result{results.length > 1 ? "s" : ""} for
                  &quot;{searchQuery}&quot;
                </p>
              </div>

              {/* Stats overview */}
              {stats && (
                <TopperCard
                  topper={stats.topper!}
                  getGrade={getGrade}
                  getStatusVariant={getStatusVariant}
                />
              )}

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {results.map((student) => (
                  <ResultCard
                    key={student.rollNumber}
                    student={student}
                    gradeInfo={getGrade(student.total)}
                    statusVariant={getStatusVariant(student.status)}
                    getSubjectColor={getSubjectColor}
                    compact
                    allStudents={allResults}
                    getGrade={getGrade}
                    getStatusVariant={getStatusVariant}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* No results */}
          {hasSearched && !loading && results.length === 0 && !error && (
            <motion.div
              key="no-results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Card className="border-dashed">
                <CardContent className="p-12 text-center">
                  <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Search className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No Results Found</h3>
                  <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                    No student found matching &quot;{searchQuery}&quot;. Please check
                    the roll number or name and try again.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => handleSearch("")}
                  >
                    Clear Search
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading State */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <Card className="animate-pulse">
                  <CardContent className="p-6 space-y-4">
                    <div className="h-5 bg-muted rounded w-1/3" />
                    <div className="h-7 bg-muted rounded w-2/3" />
                    <div className="h-4 bg-muted rounded w-full" />
                    <div className="h-4 bg-muted rounded w-4/5" />
                    <div className="h-4 bg-muted rounded w-3/5" />
                  </CardContent>
                </Card>
              </Card>
            ))}
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
