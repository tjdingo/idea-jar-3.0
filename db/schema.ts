import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const memberRoleEnum = pgEnum("member_role", ["owner", "member"]);
export const eventStatusEnum = pgEnum("event_status", ["scheduled", "completed", "archived"]);
export const assistantRoleEnum = pgEnum("assistant_role", ["user", "assistant", "system"]);
export const savedItemTypeEnum = pgEnum("saved_item_type", ["place", "link"]);

export const profiles = pgTable("profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  clerkUserId: varchar("clerk_user_id", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 320 }).notNull(),
  displayName: varchar("display_name", { length: 120 }).notNull(),
  homeLocation: text("home_location"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const jars = pgTable("jars", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description"),
  ownerId: uuid("owner_id")
    .references(() => profiles.id, { onDelete: "cascade" })
    .notNull(),
  inviteToken: varchar("invite_token", { length: 128 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const jarMembers = pgTable(
  "jar_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    jarId: uuid("jar_id")
      .references(() => jars.id, { onDelete: "cascade" })
      .notNull(),
    profileId: uuid("profile_id")
      .references(() => profiles.id, { onDelete: "cascade" })
      .notNull(),
    role: memberRoleEnum("role").default("member").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    jarMemberUnique: uniqueIndex("jar_members_jar_profile_unique").on(table.jarId, table.profileId),
    jarIdx: index("jar_members_jar_id_idx").on(table.jarId),
    profileIdx: index("jar_members_profile_id_idx").on(table.profileId),
  }),
);

export const ideas = pgTable(
  "ideas",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    jarId: uuid("jar_id")
      .references(() => jars.id, { onDelete: "cascade" })
      .notNull(),
    title: varchar("title", { length: 180 }).notNull(),
    category: varchar("category", { length: 80 }),
    location: text("location"),
    notes: text("notes"),
    isArchived: boolean("is_archived").default(false).notNull(),
    createdById: uuid("created_by_id")
      .references(() => profiles.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    jarIdx: index("ideas_jar_id_idx").on(table.jarId),
  }),
);

export const events = pgTable(
  "events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    jarId: uuid("jar_id")
      .references(() => jars.id, { onDelete: "cascade" })
      .notNull(),
    title: varchar("title", { length: 180 }).notNull(),
    scheduledFor: timestamp("scheduled_for", { withTimezone: true }).notNull(),
    status: eventStatusEnum("status").default("scheduled").notNull(),
    rating: integer("rating"),
    completionNotes: text("completion_notes"),
    archivedAsMemory: boolean("archived_as_memory").default(false).notNull(),
    createdById: uuid("created_by_id")
      .references(() => profiles.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    jarIdx: index("events_jar_id_idx").on(table.jarId),
    statusIdx: index("events_status_idx").on(table.status),
  }),
);

export const eventIdeas = pgTable(
  "event_ideas",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    eventId: uuid("event_id")
      .references(() => events.id, { onDelete: "cascade" })
      .notNull(),
    ideaId: uuid("idea_id")
      .references(() => ideas.id, { onDelete: "cascade" })
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    eventIdeaUnique: uniqueIndex("event_ideas_event_idea_unique").on(table.eventId, table.ideaId),
    eventIdx: index("event_ideas_event_id_idx").on(table.eventId),
    ideaIdx: index("event_ideas_idea_id_idx").on(table.ideaId),
  }),
);

export const eventPhotos = pgTable(
  "event_photos",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    eventId: uuid("event_id")
      .references(() => events.id, { onDelete: "cascade" })
      .notNull(),
    blobPath: text("blob_path").notNull(),
    contentType: varchar("content_type", { length: 120 }).notNull(),
    sizeBytes: integer("size_bytes").notNull(),
    uploadedById: uuid("uploaded_by_id")
      .references(() => profiles.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    eventIdx: index("event_photos_event_id_idx").on(table.eventId),
  }),
);

export const assistantThreads = pgTable(
  "assistant_threads",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .references(() => profiles.id, { onDelete: "cascade" })
      .notNull(),
    title: varchar("title", { length: 180 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    profileIdx: index("assistant_threads_profile_id_idx").on(table.profileId),
  }),
);

export const assistantMessages = pgTable(
  "assistant_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    threadId: uuid("thread_id")
      .references(() => assistantThreads.id, { onDelete: "cascade" })
      .notNull(),
    role: assistantRoleEnum("role").notNull(),
    content: text("content").notNull(),
    normalizedPayload: jsonb("normalized_payload"),
    provider: varchar("provider", { length: 64 }),
    model: varchar("model", { length: 120 }),
    requestId: varchar("request_id", { length: 128 }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    threadIdx: index("assistant_messages_thread_id_idx").on(table.threadId),
  }),
);

export const savedItems = pgTable(
  "saved_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .references(() => profiles.id, { onDelete: "cascade" })
      .notNull(),
    type: savedItemTypeEnum("type").notNull(),
    title: varchar("title", { length: 240 }).notNull(),
    url: text("url"),
    address: text("address"),
    notes: text("notes"),
    sourceThreadId: uuid("source_thread_id").references(() => assistantThreads.id, {
      onDelete: "set null",
    }),
    payload: jsonb("payload").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    profileIdx: index("saved_items_profile_id_idx").on(table.profileId),
    typeIdx: index("saved_items_type_idx").on(table.type),
  }),
);

export const userProviderSettings = pgTable(
  "user_provider_settings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    profileId: uuid("profile_id")
      .references(() => profiles.id, { onDelete: "cascade" })
      .notNull()
      .unique(),
    provider: varchar("provider", { length: 64 }).default("openai").notNull(),
    model: varchar("model", { length: 120 }).default("gpt-4.1-mini").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    providerModelIdx: index("user_provider_settings_provider_model_idx").on(table.provider, table.model),
  }),
);
