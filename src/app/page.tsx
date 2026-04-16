"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GraduationCap,
  Search,
  BarChart3,
  Trophy,
  Users,
  TrendingUp,
  ArrowRight,
  BookOpen,
  Star,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import HeroSection from "@/components/portal/hero-section";
import SearchSection from "@/components/portal/search-section";
import ResultCard from "@/components/portal/result-card";
import StatsCards from "@/components/portal/stats-cards";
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const fetchResults = async (query: string = "") => {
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

      if (!query) {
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

  useEffect(() => {
    fetchResults();
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      setHasSearched(true);
      setSelectedStudent(null);
      fetchResults(query.trim());
    } else {
      setHasSearched(false);
      setSelectedStudent(null);
      setResults(allResults);
    }
  };

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase().trim();
    if (s === "good") return "default" as const;
    if (s === "excellent" || s === "outstanding") return "default" as const;
    if (s === "mediocre" || s === "average") return "secondary" as const;
    if (s === "poor" || s === "fail") return "destructive" as const;
    return "outline" as const;
  };

  const getStatusVariant = (status: string) => {
    const s = status.toLowerCase().trim();
    if (s === "good" || s === "excellent" || s === "outstanding") return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800";
    if (s === "mediocre" || s === "average") return "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800";
    if (s === "poor" || s === "fail") return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800";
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
        <SearchSection
          onSearch={handleSearch}
          searchQuery={searchQuery}
          loading={loading}
        />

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
                  onClick={() => fetchResults(searchQuery)}
                >
                  Try Again
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Search Results - Individual Student View */}
        {hasSearched && !loading && results.length === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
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
            <div className="mt-4 text-center">
              <Button
                variant="ghost"
                onClick={() => handleSearch("")}
                className="text-muted-foreground hover:text-foreground"
              >
                View All Results
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {/* Multiple Results or All Results */}
        <AnimatePresence mode="wait">
          {!hasSearched && !loading && results.length > 0 && stats && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Stats Cards */}
              <StatsCards stats={stats} />

              {/* Topper Card */}
              {stats.topper && (
                <TopperCard
                  topper={stats.topper}
                  getGrade={getGrade}
                  getStatusVariant={getStatusVariant}
                />
              )}

              {/* Performance Charts */}
              <PerformanceCharts
                students={allResults}
                stats={stats}
                getStatusVariant={getStatusVariant}
              />

              {/* Results Table */}
              <ResultsTable
                students={allResults}
                getGrade={getGrade}
                getStatusVariant={getStatusVariant}
                onRowClick={(student) => {
                  setSelectedStudent(student);
                  handleSearch(student.rollNumber);
                }}
              />
            </motion.div>
          )}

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
              <div className="text-center">
                <Button
                  variant="ghost"
                  onClick={() => handleSearch("")}
                  className="text-muted-foreground hover:text-foreground"
                >
                  View All Results
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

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
                    No student found matching &quot;{searchQuery}&quot;. Please check the
                    roll number or name and try again.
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
                <CardHeader>
                  <div className="h-5 bg-muted rounded w-1/3" />
                  <div className="h-7 bg-muted rounded w-2/3" />
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="h-4 bg-muted rounded w-full" />
                  <div className="h-4 bg-muted rounded w-4/5" />
                  <div className="h-4 bg-muted rounded w-3/5" />
                </CardContent>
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
