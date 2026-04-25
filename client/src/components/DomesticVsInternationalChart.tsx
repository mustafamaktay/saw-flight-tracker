import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

interface DomesticVsInternationalChartProps {
  data?: {
    totalDomestic: number;
    totalInternational: number;
    averageDomesticPerFlight: number;
    averageInternationalPerFlight: number;
  };
  isLoading?: boolean;
}

const COLORS = ["#3b82f6", "#a855f7"];

export default function DomesticVsInternationalChart({
  data,
  isLoading,
}: DomesticVsInternationalChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>İç Hat / Dış Hat Karşılaştırması</CardTitle>
          <CardDescription>Havalimanı trafiğinin dağılımı</CardDescription>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-80" />
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>İç Hat / Dış Hat Karşılaştırması</CardTitle>
          <CardDescription>Havalimanı trafiğinin dağılımı</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center text-muted-foreground">
            Veri bulunamadı
          </div>
        </CardContent>
      </Card>
    );
  }

  const pieData = [
    { name: "İç Hat", value: data.totalDomestic },
    { name: "Dış Hat", value: data.totalInternational },
  ];

  const barData = [
    {
      name: "İç Hat",
      total: data.totalDomestic,
      average: Math.round(data.averageDomesticPerFlight),
    },
    {
      name: "Dış Hat",
      total: data.totalInternational,
      average: Math.round(data.averageInternationalPerFlight),
    },
  ];

  const totalFlights = data.totalDomestic + data.totalInternational;

  return (
    <Card>
      <CardHeader>
        <CardTitle>İç Hat / Dış Hat Karşılaştırması</CardTitle>
        <CardDescription>Havalimanı trafiğinin dağılımı</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pie Chart */}
          <div>
            <h3 className="text-sm font-semibold mb-4">Uçuş Dağılımı</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart */}
          <div>
            <h3 className="text-sm font-semibold mb-4">Detaylı Karşılaştırma</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="total" fill="#3b82f6" name="Toplam Uçuş" />
                <Bar dataKey="average" fill="#a855f7" name="Ort. Uçuş" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-xs font-semibold text-blue-600 uppercase">İç Hat</p>
            <p className="text-2xl font-bold text-blue-900 mt-1">{data.totalDomestic}</p>
            <p className="text-xs text-blue-700 mt-1">
              {totalFlights > 0
                ? Math.round((data.totalDomestic / totalFlights) * 100)
                : 0}
              % toplam trafiğin
            </p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-xs font-semibold text-purple-600 uppercase">Dış Hat</p>
            <p className="text-2xl font-bold text-purple-900 mt-1">{data.totalInternational}</p>
            <p className="text-xs text-purple-700 mt-1">
              {totalFlights > 0
                ? Math.round((data.totalInternational / totalFlights) * 100)
                : 0}
              % toplam trafiğin
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
