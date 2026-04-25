import { useState } from "react";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, RefreshCw, AlertCircle } from "lucide-react";
import DeparturesTable from "@/components/DeparturesTable";
import ArrivalsTable from "@/components/ArrivalsTable";
import DensityIndicator from "@/components/DensityIndicator";
import StatisticsCards from "@/components/StatisticsCards";
import DailyTrendChart from "@/components/DailyTrendChart";
import HourlyDensityChart from "@/components/HourlyDensityChart";
import DomesticVsInternationalChart from "@/components/DomesticVsInternationalChart";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<"departure" | "arrival">("departure");
  const [searchQuery, setSearchQuery] = useState("");
  const [flightClass, setFlightClass] = useState<"all" | "domestic" | "international">("all");
  const [page, setPage] = useState(1);

  // Fetch flights
  const flightsQuery = trpc.flights.list.useQuery({
    type: activeTab as "departure" | "arrival",
    flightClass: flightClass === "all" ? undefined : (flightClass as "domestic" | "international"),
    search: searchQuery || undefined,
    page,
    pageSize: 20,
    sortBy: "scheduledTime",
    sortOrder: "asc",
  });

  // Fetch current density
  const densityQuery = trpc.stats.currentDensity.useQuery();

  // Fetch trends
  const trendsQuery = trpc.stats.trends.useQuery({ days: 7, hourly: false });

  // Fetch hourly density
  const hourlyQuery = trpc.stats.hourlyDensity.useQuery({});

  // Fetch domestic vs international
  const comparisonQuery = trpc.stats.domesticVsInternational.useQuery({ days: 7 });

  // Scrape and update
  const scrapeUtils = trpc.useUtils();
  const scrapeMutation = trpc.flights.scrapeAndUpdate.useMutation({
    onSuccess: () => {
      scrapeUtils.flights.invalidate();
      scrapeUtils.stats.invalidate();
    },
  });

  const handleRefresh = async () => {
    await scrapeMutation.mutateAsync();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Sabiha Gökçen Havalimanı</h1>
            <p className="text-muted-foreground mt-1">Gerçek zamanlı uçuş takip ve yoğunluk analizi</p>
          </div>
          <Button
            onClick={handleRefresh}
            disabled={scrapeMutation.isPending}
            className="gap-2"
          >
            {scrapeMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Güncelleniyor...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                Verileri Yenile
              </>
            )}
          </Button>
        </div>

        {/* Density Indicator */}
        <DensityIndicator
          densityLevel={(densityQuery.data?.densityLevel || "low") as "low" | "medium" | "high"}
          totalFlights={densityQuery.data?.totalFlights || 0}
          isLoading={densityQuery.isLoading}
        />

        {/* Statistics Cards */}
        <StatisticsCards
          totalFlights={densityQuery.data?.totalFlights || 0}
          departures={densityQuery.data?.departureCount || 0}
          arrivals={densityQuery.data?.arrivalCount || 0}
          domestic={densityQuery.data?.domesticCount || 0}
          international={densityQuery.data?.internationalCount || 0}
          avgDelay={densityQuery.data?.avgDelay || 0}
          isLoading={densityQuery.isLoading}
        />

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DailyTrendChart data={trendsQuery.data?.data || []} isLoading={trendsQuery.isLoading} />
          <HourlyDensityChart data={hourlyQuery.data || {}} isLoading={hourlyQuery.isLoading} />
        </div>

        {/* Domestic vs International */}
        <DomesticVsInternationalChart
          data={comparisonQuery.data}
          isLoading={comparisonQuery.isLoading}
        />

        {/* Flights Table */}
        <Card>
          <CardHeader>
            <CardTitle>
              {activeTab === "departure" ? "Kalkış Uçuşları" : "Varış Uçuşları"}
            </CardTitle>
            <CardDescription>
              {activeTab === "departure"
                ? "Sabiha Gökçen Havalimanından kalkacak uçuşlar"
                : "Sabiha Gökçen Havalimanına inecek uçuşlar"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <Input
                placeholder="Uçuş numarası, havayolu, destinasyon ara..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="flex-1"
              />
              <Select
                value={flightClass}
                onValueChange={(value: any) => {
                  setFlightClass(value);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Uçuş Sınıfı" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tümü</SelectItem>
                  <SelectItem value="domestic">İç Hat</SelectItem>
                  <SelectItem value="international">Dış Hat</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                onClick={() => {
                  setActiveTab(activeTab === "departure" ? "arrival" : "departure");
                  setPage(1);
                }}
              >
                {activeTab === "departure" ? "Varışları Göster" : "Kalkışları Göster"}
              </Button>
            </div>

            {/* Error State */}
            {flightsQuery.error && (
              <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-lg">
                <AlertCircle className="h-5 w-5" />
                <span>Uçuş verileri yüklenirken hata oluştu</span>
              </div>
            )}

            {/* Loading State */}
            {flightsQuery.isLoading && (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            )}

            {/* Empty State */}
            {!flightsQuery.isLoading && flightsQuery.data?.flights.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Uçuş verisi bulunamadı</p>
              </div>
            )}

            {/* Tables */}
            {!flightsQuery.isLoading && flightsQuery.data?.flights && (
              <>
                {activeTab === "departure" ? (
                  <DeparturesTable
                    flights={flightsQuery.data.flights}
                    page={page}
                    pageSize={20}
                    total={flightsQuery.data.total}
                    onPageChange={setPage}
                  />
                ) : (
                  <ArrivalsTable
                    flights={flightsQuery.data.flights}
                    page={page}
                    pageSize={20}
                    total={flightsQuery.data.total}
                    onPageChange={setPage}
                  />
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
