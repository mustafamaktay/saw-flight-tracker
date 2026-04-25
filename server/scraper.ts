import { JSDOM } from "jsdom";
import { InsertFlight } from "../drizzle/schema";

export interface ScrapedFlightData {
  flightNumber: string;
  airline: string;
  destination: string;
  destinationCity: string;
  scheduledTime: Date;
  estimatedTime?: Date;
  status: string;
  type: "departure" | "arrival";
  flightClass: "domestic" | "international";
  gate?: string;
  terminal?: string;
  aircraft?: string;
}

/**
 * Scrapes flight data from Sabiha Gökçen Airport official website
 * Handles both departure and arrival flights
 */
export async function scrapeFlights(
  type: "departure" | "arrival"
): Promise<ScrapedFlightData[]> {
  try {
    // Sabiha Gökçen Airport flight information URL
    const url =
      type === "departure"
        ? "https://www.sabihagokcen.com/en/flights/departures"
        : "https://www.sabihagokcen.com/en/flights/arrivals";

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Failed to fetch flights: ${response.statusText}`);
    }

    const html = await response.text();
    const dom = new JSDOM(html);
    const document = dom.window.document;

    const flights: ScrapedFlightData[] = [];

    // Parse flight table rows
    const flightRows = document.querySelectorAll("table tbody tr");

    flightRows.forEach((row: Element) => {
      try {
        const cells = row.querySelectorAll("td");
        if (cells.length < 6) return;

        // Extract data from table cells
        const flightNumber = cells[0]?.textContent?.trim() || "";
        const airline = cells[1]?.textContent?.trim() || "";
        const destination = cells[2]?.textContent?.trim() || "";
        const destinationCity = cells[3]?.textContent?.trim() || "";
        const scheduledTimeStr = cells[4]?.textContent?.trim() || "";
        const estimatedTimeStr = cells[5]?.textContent?.trim() || "";
        const statusStr = cells[6]?.textContent?.trim() || "On Time";
        const gateStr = cells[7]?.textContent?.trim() || "";
        const terminalStr = cells[8]?.textContent?.trim() || "";

        // Parse times
        const scheduledTime = parseFlightTime(scheduledTimeStr);
        const estimatedTime = parseFlightTime(estimatedTimeStr);

        if (!flightNumber || !airline || !destination || !scheduledTime) {
          return;
        }

        // Determine flight class (domestic or international)
        const flightClass = isDomesticDestination(destination)
          ? "domestic"
          : "international";

        // Normalize status
        const status = normalizeStatus(statusStr);

        const flight: ScrapedFlightData = {
          flightNumber,
          airline,
          destination,
          destinationCity,
          scheduledTime,
          estimatedTime,
          status,
          type,
          flightClass,
          gate: gateStr || undefined,
          terminal: terminalStr || undefined,
        };

        flights.push(flight);
      } catch (error) {
        console.warn("Error parsing flight row:", error);
      }
    });

    return flights;
  } catch (error) {
    console.error(`Error scraping ${type} flights:`, error);
    throw error;
  }
}

/**
 * Scrapes both departure and arrival flights
 */
export async function scrapeAllFlights(): Promise<ScrapedFlightData[]> {
  try {
    const [departures, arrivals] = await Promise.all([
      scrapeFlights("departure"),
      scrapeFlights("arrival"),
    ]);

    return [...departures, ...arrivals];
  } catch (error) {
    console.error("Error scraping all flights:", error);
    throw error;
  }
}

/**
 * Parses flight time string (e.g., "14:30", "2:45 PM")
 */
function parseFlightTime(timeStr: string): Date | undefined {
  if (!timeStr) return undefined;

  try {
    // Remove extra whitespace
    timeStr = timeStr.trim();

    // Handle 24-hour format (HH:MM)
    const match24 = timeStr.match(/^(\d{1,2}):(\d{2})$/);
    if (match24) {
      const [, hours, minutes] = match24;
      const now = new Date();
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      date.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);

      // If time is in the past, assume it's for tomorrow
      if (date < now) {
        date.setDate(date.getDate() + 1);
      }

      return date;
    }

    // Handle 12-hour format (H:MM AM/PM)
    const match12 = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (match12) {
      const [, hours, minutes, period] = match12;
      const now = new Date();
      let hour = parseInt(hours, 10);

      if (period.toUpperCase() === "PM" && hour !== 12) {
        hour += 12;
      } else if (period.toUpperCase() === "AM" && hour === 12) {
        hour = 0;
      }

      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      date.setHours(hour, parseInt(minutes, 10), 0, 0);

      // If time is in the past, assume it's for tomorrow
      if (date < now) {
        date.setDate(date.getDate() + 1);
      }

      return date;
    }

    return undefined;
  } catch (error) {
    console.warn("Error parsing flight time:", timeStr, error);
    return undefined;
  }
}

/**
 * Determines if a destination is domestic (Turkish) or international
 */
function isDomesticDestination(destination: string): boolean {
  // Common Turkish airport codes
  const domesticAirports = [
    "IST", // Istanbul
    "SAW", // Sabiha Gökçen
    "ADB", // Adana
    "AYT", // Antalya
    "BJV", // Bodrum
    "BZC", // Bozok
    "DIY", // Diyarbakır
    "DLM", // Dalaman
    "ERC", // Erzincan
    "ERZ", // Erzurum
    "ESB", // Ankara Esenboğa
    "GZT", // Gaziantep
    "GNY", // Gazipaşa
    "HRK", // Hakkari
    "ISE", // İzmir Alsancak
    "IZM", // İzmir Adnan Menderes
    "KAY", // Kayseri
    "KBL", // Kırşehir
    "KCO", // Kütahya
    "KFS", // Kars
    "KTM", // Konya
    "KYA", // Kırklareli
    "MJT", // Malatya
    "MQM", // Muş
    "MSR", // Muğla
    "NAJ", // Nevşehir
    "NKC", // Niğde
    "OGU", // Ordu
    "RZS", // Rize
    "SFJ", // Şanlıurfa
    "SZF", // Sivas
    "TJK", // Trabzon
    "TZX", // Trabzon
    "VAN", // Van
    "VOB", // Bursa
    "XCQ", // Çanakkale
    "ZTM", // Zonguldak
  ];

  return domesticAirports.includes(destination.toUpperCase());
}

/**
 * Normalizes flight status strings
 */
function normalizeStatus(status: string): string {
  const statusMap: Record<string, string> = {
    "on time": "On Time",
    "on-time": "On Time",
    "on-schedule": "On Time",
    "scheduled": "On Time",
    "delayed": "Delayed",
    "cancelled": "Cancelled",
    "canceled": "Cancelled",
    "boarding": "Boarding",
    "boarding now": "Boarding",
    "boarding soon": "Boarding",
    "gate closed": "Gate Closed",
    "gate closing": "Gate Closing",
    "departed": "Departed",
    "landed": "Landed",
    "arrived": "Arrived",
    "expected": "Expected",
    "final call": "Final Call",
  };

  const normalized = status.toLowerCase().trim();
  return statusMap[normalized] || status;
}

/**
 * Converts scraped flight data to database insert format
 */
export function convertToInsertFlight(
  data: ScrapedFlightData
): InsertFlight {
  return {
    flightNumber: data.flightNumber,
    airline: data.airline,
    destination: data.destination,
    destinationCity: data.destinationCity,
    scheduledTime: data.scheduledTime,
    estimatedTime: data.estimatedTime,
    status: data.status,
    type: data.type,
    flightClass: data.flightClass,
    gate: data.gate,
    terminal: data.terminal,
    aircraft: data.aircraft,
    scrapedAt: new Date(),
  };
}
