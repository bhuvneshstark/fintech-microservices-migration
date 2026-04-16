"use client";

import { motion } from "framer-motion";
import {
  Users,
  TrendingUp,
  Trophy,
  Target,
  BarChart3,
  Award,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface Stats {
  totalStudents: number;
  avgTotal: number;
  avgMath: number;
  avgScience: number;
  avgEnglish: number;
  highestTotal: number;
  lowestTotal: number;
  statusCount: Record<string, number>;
  topper: {
    rollNumber: string;
    name: string;
    math: number;
    science: number;
    english: number;
    total: number;
    status: string;
  } | null;
}

interface StatsCardsProps {
  stats: Stats;
}

const statItems = [
  {
    key: "totalStudents" as const,
    label: "Total Students",
    icon: Users,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-100 dark:bg-emerald-900/30",
    format: (v: number) => v.toString(),
  },
  {
    key: "avgTotal" as const,
    label: "Class Average",
    icon: TrendingUp,
    color: "text-teal-600 dark:text-teal-400",
    bg: "bg-teal-100 dark:bg-teal-900/30",
    format: (v: number) => `${v}/150`,
  },
  {
    key: "highestTotal" as const,
    label: "Highest Score",
    icon: Trophy,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-100 dark:bg-amber-900/30",
    format: (v: number) => `${v}/150`,
  },
  {
    key: "avgMath" as const,
    label: "Avg. Math",
    icon: Target,
    color: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-100 dark:bg-violet-900/30",
    format: (v: number) => `${v}/50`,
  },
];

export default function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
      {statItems.map((item, index) => {
        const Icon = item.icon;
        const value = stats[item.key];

        return (
          <motion.div
            key={item.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="border-border/50 hover:shadow-md transition-shadow">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                      {item.label}
                    </p>
                    <p className="text-2xl sm:text-3xl font-bold mt-1">
                      {item.format(value)}
                    </p>
                  </div>
                  <div
                    className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center flex-shrink-0`}
                  >
                    <Icon className={`h-5 w-5 ${item.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
