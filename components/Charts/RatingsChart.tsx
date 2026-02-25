"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

interface RatingsData {
  rating: string;
  count: number;
}

interface RatingsChartProps {
  data: RatingsData[];
}

export default function RatingsChart({ data }: RatingsChartProps) {
  return (
    <BarChart width={500} height={300} data={data}>
      <XAxis dataKey="rating" />
      <YAxis />
      <Tooltip />
      <Bar dataKey="count" />
    </BarChart>
  );
}
