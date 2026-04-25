import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import {
  getFlights,
  getFlightCount,
  getDensityStats,
  getLatestDensityStatus,
  upsertFlights,
  upsertDensityStats,
} from "./db";
import { scrapeAllFlights, convertToInsertFlight } from "./scraper";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  /**
   * Flights router - manages flight data queries and scraping
   */
  flights: router({
    /**
     * Get flights with filtering, sorting, and pagination
     */
    list: publicProcedure
      .input(
        z.object({
          type: z.enum(["departure", "arrival"]).optional(),
          flightClass: z.enum(["domestic", "international"]).optional(),
          search: z.string().optional(),
          page: z.number().min(1).default(1),
          pageSize: z.number().min(1).max(100).default(20),
          sortBy: z
            .enum(["scheduledTime", "airline", "destination", "status"])
            .default("scheduledTime"),
          sortOrder: z.enum(["asc", "desc"]).default("desc"),
        })
      )
      .query(async ({ input }) => {
        const offset = (input.page - 1) * input.pageSize;

        const [flights, total] = await Promise.all([
          getFlights({
            type: input.type,
            flightClass: input.flightClass,
            search: input.search,
            limit: input.pageSize,
            offset,
            sortBy: input.sortBy,
            sortOrder: input.sortOrder,
          }),
          getFlightCount({
            type: input.type,
            flightClass: input.flightClass,
            search: input.search,
          }),
        ]);

        return {
          flights,
          total,
          page: input.page,
          pageSize: input.pageSize,
          totalPages: Math.ceil(total / input.pageSize),
        };
      }),

    /**
     * Get departures
     */
    departures: publicProcedure
      .input(
        z.object({
          page: z.number().min(1).default(1),
          pageSize: z.number().min(1).max(50).default(15),
        })
      )
      .query(async ({ input }) => {
        const offset = (input.page - 1) * input.pageSize;

        const [flights, total] = await Promise.all([
          getFlights({
            type: "departure",
            limit: input.pageSize,
            offset,
            sortBy: "scheduledTime",
            sortOrder: "asc",
          }),
          getFlightCount({ type: "departure" }),
        ]);

        return {
          flights,
          total,
          page: input.page,
          pageSize: input.pageSize,
          totalPages: Math.ceil(total / input.pageSize),
        };
      }),

    /**
     * Get arrivals
     */
    arrivals: publicProcedure
      .input(
        z.object({
          page: z.number().min(1).default(1),
          pageSize: z.number().min(1).max(50).default(15),
        })
      )
      .query(async ({ input }) => {
        const offset = (input.page - 1) * input.pageSize;

        const [flights, total] = await Promise.all([
          getFlights({
            type: "arrival",
            limit: input.pageSize,
            offset,
            sortBy: "scheduledTime",
            sortOrder: "asc",
          }),
          getFlightCount({ type: "arrival" }),
        ]);

        return {
          flights,
          total,
          page: input.page,
          pageSize: input.pageSize,
          totalPages: Math.ceil(total / input.pageSize),
        };
      }),

    /**
     * Scrape and update flight data
     */
    scrapeAndUpdate: publicProcedure.mutation(async () => {
      try {
        const scrapedFlights = await scrapeAllFlights();

        if (scrapedFlights.length === 0) {
          return {
            success: true,
            count: 0,
            message: "No flights found to update",
          };
        }

        const insertFlights = scrapedFlights.map(convertToInsertFlight);
        await upsertFlights(insertFlights);

        return {
          success: true,
          count: scrapedFlights.length,
          message: `Successfully updated ${scrapedFlights.length} flights`,
        };
      } catch (error) {
        console.error("Error scraping flights:", error);
        return {
          success: false,
          count: 0,
          message: "Error scraping flights",
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    }),
  }),

  /**
   * Statistics router - manages density and trend data
   */
  stats: router({
    /**
     * Get current density status
     */
    currentDensity: publicProcedure.query(async () => {
      const status = await getLatestDensityStatus();

      if (!status) {
        return {
          densityLevel: "low",
          totalFlights: 0,
          departureCount: 0,
          arrivalCount: 0,
          domesticCount: 0,
          internationalCount: 0,
          avgDelay: 0,
        };
      }

      return {
        densityLevel: status.densityLevel,
        totalFlights: status.totalFlights,
        departureCount: status.departureCount,
        arrivalCount: status.arrivalCount,
        domesticCount: status.domesticCount,
        internationalCount: status.internationalCount,
        avgDelay: status.avgDelay || 0,
      };
    }),

    /**
     * Get density trends for a date range
     */
    trends: publicProcedure
      .input(
        z.object({
          days: z.number().min(1).max(30).default(7),
          hourly: z.boolean().default(false),
        })
      )
      .query(async ({ input }) => {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - input.days);

        const stats = await getDensityStats({
          startDate,
          endDate,
          hour: input.hourly ? undefined : undefined,
          limit: 1000,
        });

        return {
          data: stats,
          period: {
            start: startDate,
            end: endDate,
            days: input.days,
          },
        };
      }),

    /**
     * Get hourly density data
     */
    hourlyDensity: publicProcedure
      .input(
        z.object({
          date: z.date().optional(),
        })
      )
      .query(async ({ input }) => {
        const date = input.date || new Date();

        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const stats = await getDensityStats({
          startDate: startOfDay,
          endDate: endOfDay,
          limit: 24,
        });

        // Group by hour
        const hourlyData: Record<number, any> = {};
        stats.forEach((stat: any) => {
          if (stat.hour !== null && stat.hour !== undefined) {
            hourlyData[stat.hour] = stat;
          }
        });

        return hourlyData;
      }),

    /**
     * Get domestic vs international comparison
     */
    domesticVsInternational: publicProcedure
      .input(
        z.object({
          days: z.number().min(1).max(30).default(7),
        })
      )
      .query(async ({ input }) => {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - input.days);

        const stats = await getDensityStats({
          startDate,
          endDate,
          limit: 1000,
        });

        // Aggregate data
        const aggregated = {
          totalDomestic: 0,
          totalInternational: 0,
          averageDomesticPerFlight: 0,
          averageInternationalPerFlight: 0,
        };

        if (stats.length > 0) {
          aggregated.totalDomestic = stats.reduce(
            (sum: number, s: any) => sum + s.domesticCount,
            0
          );
          aggregated.totalInternational = stats.reduce(
            (sum: number, s: any) => sum + s.internationalCount,
            0
          );
          aggregated.averageDomesticPerFlight =
            aggregated.totalDomestic / stats.length;
          aggregated.averageInternationalPerFlight =
            aggregated.totalInternational / stats.length;
        }

        return aggregated;
      }),

    /**
     * Update density statistics
     */
    updateDensity: publicProcedure.mutation(async () => {
      try {
        // Get current flights
        const flights = await getFlights({ limit: 1000 });

        if (flights.length === 0) {
          return {
            success: true,
            message: "No flights to calculate density",
          };
        }

        // Calculate statistics
        const now = new Date();
        const hour = now.getHours();

        const totalFlights = flights.length;
        const departureCount = flights.filter(
          (f: any) => f.type === "departure"
        ).length;
        const arrivalCount = flights.filter(
          (f: any) => f.type === "arrival"
        ).length;
        const domesticCount = flights.filter(
          (f: any) => f.flightClass === "domestic"
        ).length;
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
        const delayedFlights = flights.filter(
          (f: any) => f.status === "Delayed"
        ).length;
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

        return {
          success: true,
          message: "Density statistics updated",
          data: stat,
        };
      } catch (error) {
        console.error("Error updating density:", error);
        return {
          success: false,
          message: "Error updating density",
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    }),
  }),
});

export type AppRouter = typeof appRouter;
