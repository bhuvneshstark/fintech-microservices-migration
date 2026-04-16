"use client";

import { motion } from "framer-motion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ListOrdered } from "lucide-react";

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

interface ResultsTableProps {
  students: Student[];
  getGrade: (total: number) => GradeInfo;
  getStatusVariant: (status: string) => string;
  onRowClick?: (student: Student) => void;
}

export default function ResultsTable({
  students,
  getGrade,
  getStatusVariant,
  onRowClick,
}: ResultsTableProps) {
  const sortedStudents = [...students].sort((a, b) => b.total - a.total);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListOrdered className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            All Students Results
          </CardTitle>
          <CardDescription>
            Click on any student row to view detailed performance analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <div className="max-h-96 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50 hover:bg-muted/50">
                    <TableHead className="w-[60px] text-center">Rank</TableHead>
                    <TableHead className="w-[80px]">Roll No.</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-center">Math</TableHead>
                    <TableHead className="text-center">Science</TableHead>
                    <TableHead className="text-center">English</TableHead>
                    <TableHead className="text-center">Total</TableHead>
                    <TableHead className="text-center">Grade</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedStudents.map((student, index) => {
                    const grade = getGrade(student.total);
                    return (
                      <TableRow
                        key={student.rollNumber}
                        className={`cursor-pointer transition-colors hover:bg-muted/50 ${index === 0 ? "bg-emerald-50/50 dark:bg-emerald-950/20" : ""}`}
                        onClick={() => onRowClick?.(student)}
                      >
                        <TableCell className="text-center font-medium">
                          {index === 0 && <span className="text-amber-500">🏆</span>}
                          {index + 1}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {student.rollNumber}
                        </TableCell>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell className="text-center">{student.math}</TableCell>
                        <TableCell className="text-center">{student.science}</TableCell>
                        <TableCell className="text-center">{student.english}</TableCell>
                        <TableCell className="text-center font-bold">
                          {student.total}
                        </TableCell>
                        <TableCell className="text-center">
                          <span className={`font-bold ${grade.color}`}>
                            {grade.grade}
                          </span>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant="outline"
                            className={`${getStatusVariant(student.status)} text-xs border`}
                          >
                            {student.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
