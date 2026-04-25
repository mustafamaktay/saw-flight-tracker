CREATE TABLE `densityStats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`date` timestamp NOT NULL,
	`hour` int,
	`totalFlights` int NOT NULL,
	`departureCount` int NOT NULL,
	`arrivalCount` int NOT NULL,
	`domesticCount` int NOT NULL,
	`internationalCount` int NOT NULL,
	`densityLevel` enum('low','medium','high') NOT NULL,
	`avgDelay` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `densityStats_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `flights` (
	`id` int AUTO_INCREMENT NOT NULL,
	`flightNumber` varchar(10) NOT NULL,
	`airline` varchar(100) NOT NULL,
	`destination` varchar(10) NOT NULL,
	`destinationCity` varchar(100),
	`scheduledTime` timestamp NOT NULL,
	`estimatedTime` timestamp,
	`status` varchar(50) NOT NULL,
	`type` enum('departure','arrival') NOT NULL,
	`flightClass` enum('domestic','international') NOT NULL,
	`gate` varchar(10),
	`terminal` varchar(10),
	`aircraft` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`scrapedAt` timestamp NOT NULL,
	CONSTRAINT `flights_id` PRIMARY KEY(`id`)
);
