"use client";

import { motion } from "framer-motion";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { BarChart3, PieChartIcon, Activity } from "lucide-react";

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

interface PerformanceChartsProps {
  students: Student[];
  stats: Stats;
  getStatusVariant: (status: string) => string;
}

const COLORS = ["#10b981", "#f59e0b", "#ef4444", "#6366f1", "#8b5cf6"];

interface TooltipPayload {
  name: string;
  value: number;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-popover border rounded-lg shadow-lg p-3">
        <p className="font-semibold text-sm mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: <span className="font-medium">{entry.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export default function PerformanceCharts({
  students,
  stats,
  getStatusVariant,
}: PerformanceChartsProps) {
  // Student-wise total bar chart data
  const studentBarData = students.map((s) => ({
    name: s.name,
    Math: s.math,
    Science: s.science,
    English: s.english,
    total: s.total,
  }));

  // Status distribution pie chart data
  const statusData = Object.entries(stats.statusCount).map(([status, count], index) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1),
    value: count,
    color: COLORS[index % COLORS.length],
  }));

  // Average radar chart data
  const radarData = [
    { subject: "Mathematics", average: stats.avgMath, max: 50 },
    { subject: "Science", average: stats.avgScience, max: 50 },
    { subject: "English", average: stats.avgEnglish, max: 50 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                Performance Analytics
              </CardTitle>
              <CardDescription>
                Visual breakdown of class performance across subjects
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="bars" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="bars" className="gap-1.5 text-xs sm:text-sm">
                <BarChart3 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Subject Scores</span>
                <span className="sm:hidden">Scores</span>
              </TabsTrigger>
              <TabsTrigger value="distribution" className="gap-1.5 text-xs sm:text-sm">
                <PieChartIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Distribution</span>
                <span className="sm:hidden">Dist</span>
              </TabsTrigger>
              <TabsTrigger value="radar" className="gap-1.5 text-xs sm:text-sm">
                <Activity className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Class Average</span>
                <span className="sm:hidden">Avg</span>
              </TabsTrigger>
            </TabsList>

            {/* Subject-wise Bar Chart */}
            <TabsContent value="bars">
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={studentBarData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      domain={[0, 50]}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar dataKey="Math" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Science" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="English" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            {/* Status Distribution Pie Chart */}
            <TabsContent value="distribution">
              <div className="flex flex-col items-center">
                <div className="h-[300px] w-full max-w-sm">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {statusData.map((item) => (
                    <Badge
                      key={item.name}
                      variant="outline"
                      className={`${getStatusVariant(item.name)} border`}
                    >
                      <span
                        className="mr-1.5 inline-block w-2 h-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}: {item.value} students
                    </Badge>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Class Average Radar Chart */}
            <TabsContent value="radar">
              <div className="flex flex-col items-center">
                <div className="h-[350px] w-full max-w-md">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                      <PolarGrid className="opacity-30" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 13 }} />
                      <PolarRadiusAxis
                        angle={30}
                        domain={[0, 50]}
                        tick={{ fontSize: 11 }}
                      />
                      <Radar
                        name="Class Average"
                        dataKey="average"
                        stroke="#10b981"
                        fill="#10b981"
                        fillOpacity={0.3}
                        strokeWidth={2}
                      />
                      <Radar
                        name="Maximum Possible"
                        dataKey="max"
                        stroke="#e5e7eb"
                        fill="#e5e7eb"
                        fillOpacity={0.1}
                        strokeWidth={1}
                        strokeDasharray="5 5"
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Tooltip />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </motion.div>
  );
}
