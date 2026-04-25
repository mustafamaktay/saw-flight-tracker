import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { format, parseISO } from "date-fns";
import { tr } from "date-fns/locale";

interface DailyTrendChartProps {
  data: any[];
  isLoading?: boolean;
}

export default function DailyTrendChart({ data, isLoading }: DailyTrendChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Günlük Yoğunluk Trendi</CardTitle>
          <CardDescription>Son 7 günün yoğunluk verisi</CardDescription>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-80" />
        </CardContent>
      </Card>
    );
  }

  // Format data for chart
  const chartData = (data || []).map((item: any) => ({
    date: format(parseISO(item.date), "dd MMM", { locale: tr }),
    totalFlights: item.totalFlights || 0,
    departures: item.departureCount || 0,
    arrivals: item.arrivalCount || 0,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Günlük Yoğunluk Trendi</CardTitle>
        <CardDescription>Son 7 günün yoğunluk verisi</CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="h-80 flex items-center justify-center text-muted-foreground">
            Veri bulunamadı
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip
                contentStyle={{
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="totalFlights"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ fill: "#3b82f6", r: 4 }}
                name="Toplam Uçuş"
              />
              <Line
                type="monotone"
                dataKey="departures"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: "#10b981", r: 4 }}
                name="Kalkış"
              />
              <Line
                type="monotone"
                dataKey="arrivals"
                stroke="#a855f7"
                strokeWidth={2}
                dot={{ fill: "#a855f7", r: 4 }}
                name="Varış"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
