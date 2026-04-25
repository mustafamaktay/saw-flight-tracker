import { and, desc, eq, gte, lte, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, flights, InsertFlight, densityStats, InsertDensityStat } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Inserts or updates flight data in the database
 */
export async function upsertFlights(flightData: InsertFlight[]): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert flights: database not available");
    return;
  }

  try {
    for (const flight of flightData) {
      await db.insert(flights).values(flight).onDuplicateKeyUpdate({
        set: {
          airline: flight.airline,
          destination: flight.destination,
          destinationCity: flight.destinationCity,
          scheduledTime: flight.scheduledTime,
          estimatedTime: flight.estimatedTime,
          status: flight.status,
          gate: flight.gate,
          terminal: flight.terminal,
          aircraft: flight.aircraft,
          updatedAt: new Date(),
          scrapedAt: flight.scrapedAt,
        },
      });
    }
  } catch (error) {
    console.error("[Database] Failed to upsert flights:", error);
    throw error;
  }
}

/**
 * Gets flights with filtering, sorting, and pagination
 */
export async function getFlights(
  options: {
    type?: "departure" | "arrival";
    flightClass?: "domestic" | "international";
    search?: string;
    limit?: number;
    offset?: number;
    sortBy?: "scheduledTime" | "airline" | "destination" | "status";
    sortOrder?: "asc" | "desc";
  } = {}
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get flights: database not available");
    return [];
  }

  try {
    let query: any = db.select().from(flights);
    const conditions: any[] = [];

    if (options.type) {
      conditions.push(eq(flights.type, options.type));
    }

    if (options.flightClass) {
      conditions.push(eq(flights.flightClass, options.flightClass));
    }

    if (options.search) {
      const searchTerm = `%${options.search}%`;
      conditions.push(
        or(
          sql`${flights.flightNumber} LIKE ${searchTerm}`,
          sql`${flights.airline} LIKE ${searchTerm}`,
          sql`${flights.destination} LIKE ${searchTerm}`,
          sql`${flights.destinationCity} LIKE ${searchTerm}`
        )
      );
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    // Sorting
    const sortField = {
      scheduledTime: flights.scheduledTime,
      airline: flights.airline,
      destination: flights.destination,
      status: flights.status,
    }[options.sortBy || "scheduledTime"];

    const sortDir = options.sortOrder === "asc" ? "asc" : "desc";
    query = query.orderBy(sortDir === "asc" ? sortField : desc(sortField));

    // Pagination
    if (options.limit) {
      query = query.limit(options.limit);
    }
    if (options.offset) {
      query = query.offset(options.offset);
    }

    return await query;
  } catch (error) {
    console.error("[Database] Failed to get flights:", error);
    return [];
  }
}

/**
 * Gets flight count with optional filtering
 */
export async function getFlightCount(
  options: {
    type?: "departure" | "arrival";
    flightClass?: "domestic" | "international";
    search?: string;
  } = {}
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get flight count: database not available");
    return 0;
  }

  try {
    let query: any = db.select({ count: flights.id }).from(flights);
    const conditions: any[] = [];

    if (options.type) {
      conditions.push(eq(flights.type, options.type));
    }

    if (options.flightClass) {
      conditions.push(eq(flights.flightClass, options.flightClass));
    }

    if (options.search) {
      const searchTerm = `%${options.search}%`;
      conditions.push(
        or(
          sql`${flights.flightNumber} LIKE ${searchTerm}`,
          sql`${flights.airline} LIKE ${searchTerm}`,
          sql`${flights.destination} LIKE ${searchTerm}`,
          sql`${flights.destinationCity} LIKE ${searchTerm}`
        )
      );
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const result = await query;
    return result[0]?.count || 0;
  } catch (error) {
    console.error("[Database] Failed to get flight count:", error);
    return 0;
  }
}

/**
 * Inserts or updates density statistics
 */
export async function upsertDensityStats(
  statsData: InsertDensityStat[]
): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert density stats: database not available");
    return;
  }

  try {
    for (const stat of statsData) {
      await db
        .insert(densityStats)
        .values(stat)
        .onDuplicateKeyUpdate({
          set: {
            totalFlights: stat.totalFlights,
            departureCount: stat.departureCount,
            arrivalCount: stat.arrivalCount,
            domesticCount: stat.domesticCount,
            internationalCount: stat.internationalCount,
            densityLevel: stat.densityLevel,
            avgDelay: stat.avgDelay,
            updatedAt: new Date(),
          },
        });
    }
  } catch (error) {
    console.error("[Database] Failed to upsert density stats:", error);
    throw error;
  }
}

/**
 * Gets density statistics for a date range
 */
export async function getDensityStats(
  options: {
    startDate?: Date;
    endDate?: Date;
    hour?: number;
    limit?: number;
  } = {}
) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get density stats: database not available");
    return [];
  }

  try {
    let query: any = db.select().from(densityStats);
    const conditions = [];

    if (options.startDate) {
      conditions.push(gte(densityStats.date, options.startDate));
    }

    if (options.endDate) {
      conditions.push(lte(densityStats.date, options.endDate));
    }

    if (options.hour !== undefined) {
      conditions.push(eq(densityStats.hour, options.hour));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    query = query.orderBy(desc(densityStats.date));

    if (options.limit) {
      query = query.limit(options.limit);
    }

    return await query;
  } catch (error) {
    console.error("[Database] Failed to get density stats:", error);
    return [];
  }
}

/**
 * Gets latest density status
 */
export async function getLatestDensityStatus() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get latest density status: database not available");
    return null;
  }

  try {
    const result = await db
      .select()
      .from(densityStats)
      .orderBy(desc(densityStats.date))
      .limit(1);

    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[Database] Failed to get latest density status:", error);
    return null;
  }
}

/**
 * Cleans up old flight data (older than specified days)
 */
export async function cleanupOldFlights(daysOld: number = 7): Promise<number> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot cleanup old flights: database not available");
    return 0;
  }

  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await db
      .delete(flights)
      .where(lte(flights.createdAt, cutoffDate));

    return (result as any).rowsAffected || 0;
  } catch (error) {
    console.error("[Database] Failed to cleanup old flights:", error);
    return 0;
  }
}
