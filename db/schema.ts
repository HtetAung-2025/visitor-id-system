import { text, integer, sqliteTable } from "drizzle-orm/sqlite-core";

export const visits = sqliteTable("visits", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  creationKey: text("creation_key").notNull().unique(),
  selections: text("selections").notNull(),
  questionAnswers: text("question_answers").notNull().default("[]"),
  revision: integer("revision").notNull().default(0),
  visitorName: text("visitor_name").notNull().default("来場者"),
  hanakotaba: text("hanakotaba"),
  flowers: text("flowers"),
  createdAt: integer("created_at").notNull().$defaultFn(() => Date.now()),
});

export type Visit = typeof visits.$inferSelect;
export type VisitInsert = typeof visits.$inferInsert;
