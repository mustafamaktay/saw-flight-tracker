import { describe, it, expect } from "vitest";
import { convertToInsertFlight } from "./scraper";

describe("scraper", () => {
  describe("convertToInsertFlight", () => {
    it("should convert scraped flight data to database insert format", () => {
      const scrapedFlight = {
        flightNumber: "TK123",
        airline: "Turkish Airlines",
        destination: "IST",
        destinationCity: "Istanbul",
        scheduledTime: new Date("2026-04-25T10:00:00"),
        estimatedTime: new Date("2026-04-25T10:15:00"),
        status: "On Time",
        type: "departure" as const,
        flightClass: "international" as const,
        gate: "A1",
        terminal: "1",
        aircraft: "Boeing 777",
      };

      const result = convertToInsertFlight(scrapedFlight);

      expect(result).toHaveProperty("flightNumber", "TK123");
      expect(result).toHaveProperty("airline", "Turkish Airlines");
      expect(result).toHaveProperty("destination", "IST");
      expect(result).toHaveProperty("status", "On Time");
      expect(result).toHaveProperty("type", "departure");
      expect(result).toHaveProperty("flightClass", "international");
      expect(result).toHaveProperty("scrapedAt");
    });

    it("should handle optional fields correctly", () => {
      const scrapedFlight = {
        flightNumber: "PC456",
        airline: "Pegasus",
        destination: "AYT",
        destinationCity: "Antalya",
        scheduledTime: new Date("2026-04-25T14:00:00"),
        estimatedTime: null,
        status: "Delayed",
        type: "departure" as const,
        flightClass: "domestic" as const,
        gate: null,
        terminal: null,
        aircraft: null,
      };

      const result = convertToInsertFlight(scrapedFlight);

      expect(result).toHaveProperty("flightNumber", "PC456");
      expect(result).toHaveProperty("estimatedTime", null);
      expect(result).toHaveProperty("gate", null);
      expect(result).toHaveProperty("terminal", null);
      expect(result).toHaveProperty("aircraft", null);
    });
  });
});
