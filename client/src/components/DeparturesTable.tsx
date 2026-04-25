import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

interface Flight {
  id: number;
  flightNumber: string;
  airline: string;
  destination: string;
  destinationCity?: string | null;
  scheduledTime: Date;
  estimatedTime?: Date | null;
  status: string;
  type: "departure" | "arrival";
  flightClass: "domestic" | "international";
  gate?: string | null;
  terminal?: string | null;
  aircraft?: string | null;
}

interface DeparturesTableProps {
  flights: Flight[];
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "On Time":
      return "bg-green-100 text-green-800";
    case "Delayed":
      return "bg-yellow-100 text-yellow-800";
    case "Cancelled":
      return "bg-red-100 text-red-800";
    case "Boarding":
      return "bg-blue-100 text-blue-800";
    case "Departed":
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const getFlightClassColor = (flightClass: string) => {
  return flightClass === "domestic"
    ? "bg-blue-100 text-blue-800"
    : "bg-purple-100 text-purple-800";
};

export default function DeparturesTable({
  flights,
  page,
  pageSize,
  total,
  onPageChange,
}: DeparturesTableProps) {
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-4">
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="font-semibold">Uçuş No</TableHead>
              <TableHead className="font-semibold">Havayolu</TableHead>
              <TableHead className="font-semibold">Varış Noktası</TableHead>
              <TableHead className="font-semibold">Planlanan Saat</TableHead>
              <TableHead className="font-semibold">Tahmini Saat</TableHead>
              <TableHead className="font-semibold">Durum</TableHead>
              <TableHead className="font-semibold">Sınıf</TableHead>
              <TableHead className="font-semibold">Kapı</TableHead>
              <TableHead className="font-semibold">Terminal</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {flights.map((flight) => (
              <TableRow key={flight.id} className="hover:bg-muted/50 transition-colors">
                <TableCell className="font-semibold text-base">{flight.flightNumber}</TableCell>
                <TableCell className="text-sm">{flight.airline}</TableCell>
                <TableCell>
                  <div>
                    <div className="font-semibold">{flight.destination}</div>
                    <div className="text-xs text-muted-foreground">{flight.destinationCity}</div>
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  {format(new Date(flight.scheduledTime), "HH:mm", { locale: tr })}
                </TableCell>
                <TableCell className="text-sm">
                  {flight.estimatedTime
                    ? format(new Date(flight.estimatedTime), "HH:mm", { locale: tr })
                    : "-"}
                </TableCell>
                <TableCell>
                  <Badge className={`${getStatusColor(flight.status)} border-0`}>
                    {flight.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className={`${getFlightClassColor(flight.flightClass)} border-0`}>
                    {flight.flightClass === "domestic" ? "İç Hat" : "Dış Hat"}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm font-medium">{flight.gate || "-"}</TableCell>
                <TableCell className="text-sm font-medium">{flight.terminal || "-"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Toplam {total} uçuş | Sayfa {page} / {totalPages}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            Önceki
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page === totalPages}
          >
            Sonraki
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
