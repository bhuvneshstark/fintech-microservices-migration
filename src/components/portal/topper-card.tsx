"use client";

import { motion } from "framer-motion";
import { Trophy, Medal, Crown } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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

interface TopperCardProps {
  topper: Student;
  getGrade: (total: number) => GradeInfo;
  getStatusVariant: (status: string) => string;
}

export default function TopperCard({
  topper,
  getGrade,
  getStatusVariant,
}: TopperCardProps) {
  const grade = getGrade(topper.total);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
    >
      <Card className="relative overflow-hidden border-border/50 bg-gradient-to-r from-amber-50/50 via-card to-amber-50/30 dark:from-amber-950/20 dark:via-card dark:to-amber-950/10">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-full blur-2xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-emerald-500/10 to-transparent rounded-full blur-2xl" />

        <CardContent className="relative p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Trophy Icon */}
            <div className="relative flex-shrink-0">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 flex items-center justify-center shadow-xl shadow-amber-500/30">
                <Crown className="h-10 w-10 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 flex items-center justify-center shadow-lg">
                <Trophy className="h-4 w-4 text-white" />
              </div>
            </div>

            {/* Topper Info */}
            <div className="text-center sm:text-left flex-1">
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
                <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white border-0 shadow-md">
                  <Medal className="h-3.5 w-3.5 mr-1" />
                  Class Topper
                </Badge>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold">{topper.name}</h3>
              <p className="text-muted-foreground mt-1">
                Roll No. {topper.rollNumber}
              </p>
            </div>

            {/* Score Display */}
            <div className="text-center sm:text-right flex-shrink-0">
              <p className="text-sm text-muted-foreground">Total Score</p>
              <p className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text text-transparent">
                {topper.total}
              </p>
              <p className="text-sm text-muted-foreground">out of 150</p>
              <div className="flex items-center justify-center sm:justify-end gap-2 mt-2">
                <Badge variant="outline" className={getStatusVariant(topper.status)}>
                  {topper.status}
                </Badge>
                <span className={`text-lg font-bold ${grade.color}`}>
                  {grade.grade}
                </span>
              </div>
            </div>
          </div>

          {/* Subject Breakdown */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t">
            {[
              { name: "Mathematics", marks: topper.math, emoji: "📐" },
              { name: "Science", marks: topper.science, emoji: "🔬" },
              { name: "English", marks: topper.english, emoji: "📝" },
            ].map((subject) => (
              <div
                key={subject.name}
                className="text-center p-3 rounded-xl bg-muted/30"
              >
                <span className="text-lg">{subject.emoji}</span>
                <p className="text-sm font-medium mt-1">{subject.name}</p>
                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {subject.marks}
                  <span className="text-xs text-muted-foreground font-normal">
                    /50
                  </span>
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
