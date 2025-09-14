import {
    pgTable,
    text,
    uuid,
    boolean,
    integer,
    timestamp,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const filesTable = pgTable("files", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    path: text("path").notNull(),
    size: integer("size").notNull(),
    type: text("type").notNull(),

    fileUrl: text("file_url").notNull(),
    thumbnailUrl: text("thumbnail_url"),

    userID: text("user_id").notNull(),
    parentID: uuid("parent_id"),

    isFolder: boolean("is_folder").notNull().default(false),
    isStarred: boolean("is_starred").notNull().default(false),
    isTrash: boolean("is_trash").notNull().default(false),

    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const usersRelations = relations(filesTable, ({ one, many }) => ({
    parent: one(filesTable, {
        fields: [filesTable.parentID],
        references: [filesTable.id],
    }),
    children: many(filesTable),
}));


export const file = typeof filesTable.$inferSelect;
export const newFile = typeof filesTable.$inferInsert;