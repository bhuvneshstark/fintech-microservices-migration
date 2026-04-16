"use client";

import { motion } from "framer-motion";
import {
  Award,
  BookOpen,
  Calculator,
  FlaskConical,
  Languages,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface Student {
  rollNumber: string;
  name: string;
  math: number;
  science: number;
  english: number;
  total: number;
  status: string;
}

interface GradeInfo {
  grade: string;
  color: string;
}

interface ResultCardProps {
  student: Student;
  gradeInfo: GradeInfo;
  statusVariant: string;
  getSubjectColor: (marks: number) => string;
  allStudents: Student[];
  getGrade: (total: number) => GradeInfo;
  getStatusVariant: (status: string) => string;
  compact?: boolean;
}

function getRank(student: Student, allStudents: Student[]): number {
  const sorted = [...allStudents].sort((a, b) => b.total - a.total);
  return sorted.findIndex((s) => s.rollNumber === student.rollNumber) + 1;
}

function getPercentile(student: Student, allStudents: Student[]): number {
  const totalBelow = allStudents.filter(
    (s) => s.total < student.total
  ).length;
  return Math.round((totalBelow / allStudents.length) * 100);
}

export default function ResultCard({
  student,
  gradeInfo,
  statusVariant,
  getSubjectColor,
  allStudents,
  getGrade,
  getStatusVariant,
  compact = false,
}: ResultCardProps) {
  const rank = getRank(student, allStudents);
  const percentile = getPercentile(student, allStudents);

  const subjects = [
    {
      name: "Mathematics",
      marks: student.math,
      icon: Calculator,
      max: 50,
    },
    {
      name: "Science",
      marks: student.science,
      icon: FlaskConical,
      max: 50,
    },
    {
      name: "English",
      marks: student.english,
      icon: Languages,
      max: 50,
    },
  ];

  if (compact) {
    return (
      <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/50">
        <div className="h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Roll No. {student.rollNumber}
              </p>
              <CardTitle className="text-xl mt-0.5">{student.name}</CardTitle>
            </div>
            <div className="text-right">
              <p className={`text-2xl font-bold ${gradeInfo.color}`}>
                {gradeInfo.grade}
              </p>
              <p className="text-xs text-muted-foreground">
                Rank #{rank}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {subjects.map((subject) => (
              <div
                key={subject.name}
                className="text-center p-2 rounded-lg bg-muted/50"
              >
                <p className="text-xs text-muted-foreground">{subject.name.slice(0, 3)}</p>
                <p className="text-lg font-bold">{subject.marks}</p>
                <p className="text-[10px] text-muted-foreground">/ {subject.max}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between pt-2 border-t">
            <div>
              <p className="text-sm font-semibold">Total: {student.total}/150</p>
            </div>
            <Badge variant="outline" className={statusVariant}>
              {student.status}
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Main Result Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="lg:col-span-2"
      >
        <Card className="overflow-hidden border-border/50">
          <div className="h-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600" />
          <CardHeader className="pb-2">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 flex-shrink-0">
                  <Award className="h-7 w-7 text-white" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Roll Number: <span className="font-mono font-semibold text-foreground">{student.rollNumber}</span>
                  </p>
                  <CardTitle className="text-3xl mt-1">{student.name}</CardTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className={statusVariant}>
                      {student.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Rank #{rank} out of {allStudents.length}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm text-muted-foreground">Overall Grade</p>
                <p className={`text-5xl font-bold ${gradeInfo.color}`}>
                  {gradeInfo.grade}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4 space-y-6">
            {/* Total Score */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-muted/50 to-muted/30 border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-muted-foreground">
                  Total Score
                </span>
                <span className="text-sm text-muted-foreground">
                  {student.total} / 150
                </span>
              </div>
              <Progress
                value={(student.total / 150) * 100}
                className="h-3"
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-muted-foreground">
                  {Math.round((student.total / 150) * 100)}% overall
                </span>
                <span className="text-xs text-muted-foreground">
                  Top {100 - percentile}% percentile
                </span>
              </div>
            </div>

            {/* Subject-wise Scores */}
            <div>
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-muted-foreground" />
                Subject-wise Performance
              </h3>
              <div className="grid gap-3 sm:grid-cols-3">
                {subjects.map((subject) => {
                  const Icon = subject.icon;
                  const percentage = (subject.marks / subject.max) * 100;
                  let trendIcon = <Minus className="h-3.5 w-3.5 text-amber-500" />;
                  if (percentage >= 70)
                    trendIcon = (
                      <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                    );
                  if (percentage < 50)
                    trendIcon = (
                      <TrendingDown className="h-3.5 w-3.5 text-red-500" />
                    );

                  return (
                    <div
                      key={subject.name}
                      className="p-4 rounded-xl border bg-card hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                            <Icon className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <span className="text-sm font-medium">
                            {subject.name}
                          </span>
                        </div>
                        {trendIcon}
                      </div>
                      <div className="flex items-end justify-between">
                        <div>
                          <p className="text-3xl font-bold">{subject.marks}</p>
                          <p className="text-xs text-muted-foreground">
                            out of {subject.max}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-muted-foreground">
                            {percentage}%
                          </p>
                        </div>
                      </div>
                      <Progress
                        value={percentage}
                        className="h-1.5 mt-3"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Side Stats */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        {/* Class Position */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Class Position
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">
                #{rank}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                out of {allStudents.length} students
              </p>
            </div>
            <div className="mt-3 pt-3 border-t">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Percentile</span>
                <span className="font-medium">{percentile}th</span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-muted-foreground">Score Difference</span>
                <span className="font-medium">
                  {student.total - (allStudents.reduce((a, b) => a + b.total, 0) / allStudents.length) >= 0 ? "+" : ""}
                  {Math.round(student.total - (allStudents.reduce((a, b) => a + b.total, 0) / allStudents.length))}
                  from avg
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Comparison */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Your vs Class Average
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {subjects.map((subject) => {
              const classAvg =
                Math.round(
                  allStudents.reduce(
                    (sum, s) =>
                      sum +
                      (subject.name === "Mathematics"
                        ? s.math
                        : subject.name === "Science"
                        ? s.science
                        : s.english),
                    0
                  ) / allStudents.length
                );
              const diff = subject.marks - classAvg;

              return (
                <div key={subject.name} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{subject.name.slice(0, 4)}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{subject.marks}</span>
                    <span className="text-muted-foreground">vs</span>
                    <span className="text-muted-foreground">{classAvg}</span>
                    <span
                      className={`text-xs font-medium ${diff >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}
                    >
                      {diff >= 0 ? "+" : ""}
                      {diff}
                    </span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
