import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface HourlyDensityChartProps {
  data: Record<number, any>;
  isLoading?: boolean;
}

export default function HourlyDensityChart({ data, isLoading }: HourlyDensityChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Saatlik Yoğunluk Analizi</CardTitle>
          <CardDescription>Bugünün saatlik yoğunluk verisi</CardDescription>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-80" />
        </CardContent>
      </Card>
    );
  }

  // Format data for chart
  const chartData = Object.entries(data || {})
    .map(([hour, item]: [string, any]) => ({
      hour: `${hour}:00`,
      totalFlights: item?.totalFlights || 0,
      domestic: item?.domesticCount || 0,
      international: item?.internationalCount || 0,
    }))
    .sort((a, b) => parseInt(a.hour) - parseInt(b.hour));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Saatlik Yoğunluk Analizi</CardTitle>
        <CardDescription>Bugünün saatlik yoğunluk verisi</CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="h-80 flex items-center justify-center text-muted-foreground">
            Veri bulunamadı
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                }}
              />
              <Legend />
              <Bar dataKey="domestic" stackId="a" fill="#3b82f6" name="İç Hat" />
              <Bar dataKey="international" stackId="a" fill="#a855f7" name="Dış Hat" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
