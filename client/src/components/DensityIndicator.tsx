import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, TrendingUp, Zap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface DensityIndicatorProps {
  densityLevel: "low" | "medium" | "high";
  totalFlights: number;
  isLoading?: boolean;
}

const getDensityConfig = (level: "low" | "medium" | "high") => {
  switch (level) {
    case "low":
      return {
        label: "Düşük Yoğunluk",
        description: "Havalimanı trafiği normal seviyede",
        color: "bg-green-500",
        lightColor: "bg-green-100",
        textColor: "text-green-700",
        icon: "✓",
      };
    case "medium":
      return {
        label: "Orta Yoğunluk",
        description: "Havalimanı trafiği artmaya başladı",
        color: "bg-yellow-500",
        lightColor: "bg-yellow-100",
        textColor: "text-yellow-700",
        icon: "⚠",
      };
    case "high":
      return {
        label: "Yüksek Yoğunluk",
        description: "Havalimanı trafiği yoğun",
        color: "bg-red-500",
        lightColor: "bg-red-100",
        textColor: "text-red-700",
        icon: "!",
      };
  }
};

export default function DensityIndicator({
  densityLevel,
  totalFlights,
  isLoading,
}: DensityIndicatorProps) {
  const config = getDensityConfig(densityLevel);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Yoğunluk Durumu</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-24" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle>Yoğunluk Durumu</CardTitle>
        <CardDescription>Anlık havalimanı trafiği durumu</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-6">
          {/* Status Indicator */}
          <div className={`${config.lightColor} rounded-full p-8 flex items-center justify-center`}>
            <div className={`${config.color} rounded-full w-16 h-16 flex items-center justify-center text-white text-3xl font-bold animate-pulse`}>
              {config.icon}
            </div>
          </div>

          {/* Status Info */}
          <div className="flex-1">
            <h3 className={`text-2xl font-bold ${config.textColor}`}>{config.label}</h3>
            <p className="text-muted-foreground mt-1">{config.description}</p>
            <div className="mt-4 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium">{totalFlights} uçuş</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium">
                  {densityLevel === "low" ? "Normal" : densityLevel === "medium" ? "Artan" : "Kritik"}
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-32">
            <div className="text-xs font-semibold text-muted-foreground mb-2">Yoğunluk Seviyesi</div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full ${config.color} transition-all duration-300`}
                style={{
                  width:
                    densityLevel === "low"
                      ? "33%"
                      : densityLevel === "medium"
                        ? "66%"
                        : "100%",
                }}
              />
            </div>
            <div className="text-xs text-muted-foreground mt-2">
              {densityLevel === "low"
                ? "0-33%"
                : densityLevel === "medium"
                  ? "33-66%"
                  : "66-100%"}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
