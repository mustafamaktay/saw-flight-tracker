import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Plane, TrendingUp, Users, Clock } from "lucide-react";

interface StatisticsCardsProps {
  totalFlights: number;
  departures: number;
  arrivals: number;
  domestic: number;
  international: number;
  avgDelay: number;
  isLoading?: boolean;
}

export default function StatisticsCards({
  totalFlights,
  departures,
  arrivals,
  domestic,
  international,
  avgDelay,
  isLoading,
}: StatisticsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <Skeleton className="h-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const stats = [
    {
      label: "Toplam Uçuş",
      value: totalFlights,
      icon: Plane,
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Kalkış",
      value: departures,
      icon: TrendingUp,
      color: "bg-green-100 text-green-600",
    },
    {
      label: "Varış",
      value: arrivals,
      icon: TrendingUp,
      color: "bg-purple-100 text-purple-600",
    },
    {
      label: "İç Hat",
      value: domestic,
      icon: Users,
      color: "bg-orange-100 text-orange-600",
    },
    {
      label: "Dış Hat",
      value: international,
      icon: Plane,
      color: "bg-pink-100 text-pink-600",
    },
    {
      label: "Ort. Gecikme",
      value: `${avgDelay}%`,
      icon: Clock,
      color: "bg-red-100 text-red-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} rounded-lg p-2`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
