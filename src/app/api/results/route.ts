import { NextResponse } from "next/server";

const SHEET_ID = "12oub_CAVEBdW1g5kPFCS7R-XPfa3_h7T4uolMV5b6gY";
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=0`;

interface Student {
  rollNumber: string;
  name: string;
  math: number;
  science: number;
  english: number;
  total: number;
  status: string;
}

// In-memory cache
let cache: { data: Student[]; timestamp: number } | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

async function fetchStudents(): Promise<Student[]> {
  // Return cached data if still valid
  if (cache && Date.now() - cache.timestamp < CACHE_DURATION) {
    return cache.data;
  }

  try {
    const response = await fetch(CSV_URL, {
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch sheet: ${response.status}`);
    }

    const csvText = await response.text();
    const lines = csvText.trim().split("\n");

    if (lines.length < 2) {
      throw new Error("Sheet has no data rows");
    }

    const students: Student[] = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim());
      if (cols.length >= 7) {
        students.push({
          rollNumber: cols[0],
          name: cols[1].charAt(0).toUpperCase() + cols[1].slice(1).toLowerCase(),
          math: parseInt(cols[2], 10) || 0,
          science: parseInt(cols[3], 10) || 0,
          english: parseInt(cols[4], 10) || 0,
          total: parseInt(cols[5], 10) || 0,
          status: (cols[6] || "").trim(),
        });
      }
    }

    cache = { data: students, timestamp: Date.now() };
    return students;
  } catch (error) {
    console.error("Error fetching Google Sheet:", error);
    // Return cached data even if expired, if available
    if (cache) return cache.data;
    throw error;
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim().toLowerCase() || "";
    const roll = searchParams.get("roll")?.trim() || "";

    const students = await fetchStudents();

    // Filter by roll number or name query
    let filtered = students;
    if (roll) {
      filtered = students.filter((s) => s.rollNumber === roll);
    } else if (query) {
      filtered = students.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.rollNumber.includes(query)
      );
    }

    // Compute class statistics
    const totalStudents = students.length;
    const avgTotal =
      totalStudents > 0
        ? Math.round(students.reduce((sum, s) => sum + s.total, 0) / totalStudents)
        : 0;
    const avgMath =
      totalStudents > 0
        ? Math.round(students.reduce((sum, s) => sum + s.math, 0) / totalStudents)
        : 0;
    const avgScience =
      totalStudents > 0
        ? Math.round(students.reduce((sum, s) => sum + s.science, 0) / totalStudents)
        : 0;
    const avgEnglish =
      totalStudents > 0
        ? Math.round(students.reduce((sum, s) => sum + s.english, 0) / totalStudents)
        : 0;

    const highestTotal = totalStudents > 0
      ? Math.max(...students.map((s) => s.total))
      : 0;
    const lowestTotal = totalStudents > 0
      ? Math.min(...students.map((s) => s.total))
      : 0;

    const statusCount = students.reduce(
      (acc, s) => {
        const status = s.status.toLowerCase();
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const topper = totalStudents > 0
      ? students.reduce((a, b) => (a.total > b.total ? a : b))
      : null;

    return NextResponse.json({
      success: true,
      results: filtered,
      allStudents: students,
      stats: {
        totalStudents,
        avgTotal,
        avgMath,
        avgScience,
        avgEnglish,
        highestTotal,
        lowestTotal,
        statusCount,
        topper,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch student results. Please try again later.",
        results: [],
        stats: null,
      },
      { status: 500 }
    );
  }
}
