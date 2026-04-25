import cron from "node-cron";
import { scrapeAllFlights, convertToInsertFlight } from "./scraper";
import { upsertFlights, getFlights, upsertDensityStats, cleanupOldFlights } from "./db";

let isRunning = false;

/**
 * Initialize cron jobs for periodic scraping and data updates
 */
export function initializeCronJobs() {
  console.log("[Cron] Initializing cron jobs...");

  // Scrape flights every 5 minutes
  const scrapeJob = cron.schedule("*/5 * * * *", async () => {
    if (isRunning) {
      console.log("[Cron] Scrape job already running, skipping...");
      return;
    }

    isRunning = true;
    try {
      console.log("[Cron] Starting flight scraping...");
      const scrapedFlights = await scrapeAllFlights();

      if (scrapedFlights.length > 0) {
        const insertFlights = scrapedFlights.map(convertToInsertFlight);
        await upsertFlights(insertFlights);
        console.log(`[Cron] Successfully scraped and updated ${scrapedFlights.length} flights`);
      } else {
        console.log("[Cron] No flights found during scraping");
      }
    } catch (error) {
      console.error("[Cron] Error during flight scraping:", error);
    } finally {
      isRunning = false;
    }
  });

  // Update density statistics every 10 minutes
  const densityJob = cron.schedule("*/10 * * * *", async () => {
    try {
      console.log("[Cron] Updating density statistics...");
      const flights = await getFlights({ limit: 1000 });

      if (flights.length === 0) {
        console.log("[Cron] No flights found for density calculation");
        return;
      }

      // Calculate statistics
      const now = new Date();
      const hour = now.getHours();

      const totalFlights = flights.length;
      const departureCount = flights.filter((f: any) => f.type === "departure").length;
      const arrivalCount = flights.filter((f: any) => f.type === "arrival").length;
      const domesticCount = flights.filter((f: any) => f.flightClass === "domestic").length;
      const internationalCount = flights.filter(
        (f: any) => f.flightClass === "international"
      ).length;

      // Determine density level
      let densityLevel: "low" | "medium" | "high" = "low";
      if (totalFlights > 50) {
        densityLevel = "high";
      } else if (totalFlights > 25) {
        densityLevel = "medium";
      }

      // Calculate average delay
      const delayedFlights = flights.filter((f: any) => f.status === "Delayed").length;
      const avgDelay = Math.round((delayedFlights / totalFlights) * 100);

      const stat = {
        date: now,
        hour,
        totalFlights,
        departureCount,
        arrivalCount,
        domesticCount,
        internationalCount,
        densityLevel,
        avgDelay,
      };

      await upsertDensityStats([stat]);
      console.log("[Cron] Successfully updated density statistics");
    } catch (error) {
      console.error("[Cron] Error updating density statistics:", error);
    }
  });

  // Cleanup old flight data every day at 2 AM
  const cleanupJob = cron.schedule("0 2 * * *", async () => {
    try {
      console.log("[Cron] Starting cleanup of old flight data...");
      const deletedCount = await cleanupOldFlights(7); // Keep last 7 days
      console.log(`[Cron] Successfully deleted ${deletedCount} old flight records`);
    } catch (error) {
      console.error("[Cron] Error cleaning up old flights:", error);
    }
  });

  console.log("[Cron] Cron jobs initialized successfully");

  // Return job references for potential stopping
  return {
    scrapeJob,
    densityJob,
    cleanupJob,
    stopAll: () => {
      scrapeJob.stop();
      densityJob.stop();
      cleanupJob.stop();
      console.log("[Cron] All cron jobs stopped");
    },
  };
}

/**
 * Get current cron job status
 */
export function getCronStatus() {
  return {
    isRunning,
    message: isRunning ? "Scraping in progress" : "Ready",
  };
}
