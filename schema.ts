import {
  pgTable,
  text,
  integer,
  timestamp,
  varchar,
  serial,
  pgEnum,
} from "drizzle-orm/pg-core";

export const auctionStatusEnum = pgEnum("auction_status", [
  "setup",
  "live",
  "paused",
  "completed",
]);

export const playerStatusEnum = pgEnum("player_status", [
  "pending",
  "bidding",
  "sold",
  "unsold",
]);

export const auctions = pgTable("auctions", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  status: auctionStatusEnum("status").default("setup").notNull(),
  defaultBudget: integer("default_budget").default(10000000).notNull(),
  minBidIncrement: integer("min_bid_increment").default(100000).notNull(),
  timerSeconds: integer("timer_seconds").default(15).notNull(),
  currentPlayerId: integer("current_player_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  auctionId: integer("auction_id")
    .references(() => auctions.id, { onDelete: "cascade" })
    .notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  shortName: varchar("short_name", { length: 10 }).notNull(),
  color: varchar("color", { length: 7 }).default("#3B82F6").notNull(),
  budget: integer("budget").notNull(),
  remainingBudget: integer("remaining_budget").notNull(),
  maxPlayers: integer("max_players").default(11).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  auctionId: integer("auction_id")
    .references(() => auctions.id, { onDelete: "cascade" })
    .notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull(),
  category: varchar("category", { length: 100 }).default("General").notNull(),
  basePrice: integer("base_price").notNull(),
  soldPrice: integer("sold_price"),
  status: playerStatusEnum("status").default("pending").notNull(),
  teamId: integer("team_id").references(() => teams.id, { onDelete: "set null" }),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bids = pgTable("bids", {
  id: serial("id").primaryKey(),
  auctionId: integer("auction_id")
    .references(() => auctions.id, { onDelete: "cascade" })
    .notNull(),
  playerId: integer("player_id")
    .references(() => players.id, { onDelete: "cascade" })
    .notNull(),
  teamId: integer("team_id")
    .references(() => teams.id, { onDelete: "cascade" })
    .notNull(),
  amount: integer("amount").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Auction = typeof auctions.$inferSelect;
export type NewAuction = typeof auctions.$inferInsert;
export type Team = typeof teams.$inferSelect;
export type NewTeam = typeof teams.$inferInsert;
export type Player = typeof players.$inferSelect;
export type NewPlayer = typeof players.$inferInsert;
export type Bid = typeof bids.$inferSelect;
export type NewBid = typeof bids.$inferInsert;
