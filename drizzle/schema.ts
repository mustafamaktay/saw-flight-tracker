import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Flights table - stores real-time flight data from Sabiha Gökçen Airport
 */
export const flights = mysqlTable("flights", {
  id: int("id").autoincrement().primaryKey(),
  /** Flight number (e.g., "TK123") */
  flightNumber: varchar("flightNumber", { length: 10 }).notNull(),
  /** Airline name (e.g., "Turkish Airlines") */
  airline: varchar("airline", { length: 100 }).notNull(),
  /** Destination or origin airport code */
  destination: varchar("destination", { length: 10 }).notNull(),
  /** Full destination or origin city name */
  destinationCity: varchar("destinationCity", { length: 100 }),
  /** Scheduled time (ISO 8601 format) */
  scheduledTime: timestamp("scheduledTime").notNull(),
  /** Estimated time (ISO 8601 format) */
  estimatedTime: timestamp("estimatedTime"),
  /** Flight status (e.g., "On Time", "Delayed", "Cancelled") */
  status: varchar("status", { length: 50 }).notNull(),
  /** Flight type: "departure" or "arrival" */
  type: mysqlEnum("type", ["departure", "arrival"]).notNull(),
  /** Domestic or international */
  flightClass: mysqlEnum("flightClass", ["domestic", "international"]).notNull(),
  /** Gate information if available */
  gate: varchar("gate", { length: 10 }),
  /** Terminal information */
  terminal: varchar("terminal", { length: 10 }),
  /** Aircraft type if available */
  aircraft: varchar("aircraft", { length: 50 }),
  /** When this record was created */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  /** When this record was last updated */
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  /** When the data was scraped from the source */
  scrapedAt: timestamp("scrapedAt").notNull(),
});

export type Flight = typeof flights.$inferSelect;
export type InsertFlight = typeof flights.$inferInsert;

/**
 * Density statistics table - stores hourly and daily airport density metrics
 */
export const densityStats = mysqlTable("densityStats", {
  id: int("id").autoincrement().primaryKey(),
  /** Date for this statistic */
  date: timestamp("date").notNull(),
  /** Hour of the day (0-23) */
  hour: int("hour"),
  /** Total number of flights */
  totalFlights: int("totalFlights").notNull(),
  /** Number of departures */
  departureCount: int("departureCount").notNull(),
  /** Number of arrivals */
  arrivalCount: int("arrivalCount").notNull(),
  /** Number of domestic flights */
  domesticCount: int("domesticCount").notNull(),
  /** Number of international flights */
  internationalCount: int("internationalCount").notNull(),
  /** Density level: "low", "medium", "high" */
  densityLevel: mysqlEnum("densityLevel", ["low", "medium", "high"]).notNull(),
  /** Average delay in minutes */
  avgDelay: int("avgDelay").default(0),
  /** When this record was created */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  /** When this record was last updated */
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DensityStat = typeof densityStats.$inferSelect;
export type InsertDensityStat = typeof densityStats.$inferInsert;
