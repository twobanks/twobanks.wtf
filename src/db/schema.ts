import { InferSelectModel, relations } from "drizzle-orm";
import {
  AnyPgColumn,
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar
} from "drizzle-orm/pg-core";
import { AdapterAccount } from "next-auth/adapters";

export const users = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  image: text("image"),
  password: text("password"),
  role: text("role").default("Atleta"),
  phone: text("phone"), 
  lastSeen: timestamp("last_seen"),
})

export const otpCodes = pgTable("otp_codes", {
  id: serial("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  codeHash: text("code_hash").notNull(),
  expiresAt: timestamp("expires_at", { mode: "date" }).notNull(),
  consumedAt: timestamp("consumed_at", { mode: "date" }),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

export const accounts = pgTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccount["type"]>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => ({
    compoundKey: primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  })
)

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
})

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (verificationToken) => ({
    compositePk: primaryKey({
      columns: [verificationToken.identifier, verificationToken.token],
    }),
  })
)

export const posts = pgTable("post", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  slug: text("slug").unique().notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  excerpt: text("excerpt"),
  published: boolean("published").default(false).notNull(),
  authorId: text("authorId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow().notNull(),
})

export const books = pgTable("book", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text("title").notNull(),
  author: text("author").notNull(),
  status: text("status").default("lido").notNull(),
  rating: integer("rating"),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { mode: "date" }).defaultNow().notNull(),
})

export const photoDestinationEnum = pgEnum("photo_destination", [
  "fotos",
  "viagens",
  "both",
]);

export const photos = pgTable("photo", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text("title").notNull(),
  imageUrl: text("imageUrl").notNull(),
  r2Key: text("r2_key"),
  camera: text("camera"),
  lens: text("lens"),
  aperture: text("aperture"),
  shutterSpeed: text("shutterSpeed"),
  iso: text("iso"),
  location: text("location"),
  displayDestinations: photoDestinationEnum("display_destinations").default("fotos").notNull(),
  tripSlug: text("trip_slug"),
  tripDaySlug: text("trip_day_slug"),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
})

export const plannedWorkouts = pgTable("planned_workout", {
  id: text("id").primaryKey(),
  date: text("date").notNull(),
  title: text("title"),
  status: integer("status"),
  steps: jsonb("steps"),
  rawPayload: jsonb("rawPayload"),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("createdAt", { mode: "date" }).defaultNow().notNull(),
})

export const stravaWorkouts = pgTable("strava_workout", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type"),
  distance: text("distance"),
  movingTime: integer("movingTime"),
  elapsedTime: integer("elapsedTime"),
  totalElevationGain: text("totalElevationGain"),
  averageSpeed: text("averageSpeed"),
  maxSpeed: text("maxSpeed"),
  averageHeartrate: integer("averageHeartrate"),
  maxHeartrate: integer("maxHeartrate"),
  averageCadence: text("averageCadence"),
  averageWatts: text("averageWatts"),
  kilojoules: text("kilojoules"),
  sufferScore: integer("sufferScore"),
  gearId: text("gearId"),
  mapPolyline: text("mapPolyline"),
  startDate: text("startDate").notNull(),
  timezone: text("timezone"),
  rawPayload: jsonb("rawPayload"),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  isDetailed: integer("isDetailed").default(0),
  detailedPayload: jsonb("detailedPayload"),
  streamPayload: jsonb("streamPayload"),
})

export const gearCategoryEnum = pgEnum("gear_category", ["watch", "shoe", "bike"]);
export const gearStatusEnum = pgEnum("gear_status", ["active", "retired"]);

export const gear = pgTable("gear", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nickname: text("nickname"),
  brandName: text("brand_name"),
  modelName: text("model_name"),
  distance: text("distance"),
  distanceKm: numeric("distance_km"),
  resourceState: integer("resource_state"),
  category: gearCategoryEnum("category").notNull().default("shoe"),
  status: gearStatusEnum("status").notNull().default("active"),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull().$onUpdate(() => new Date()),
})

export const transactionTypeEnum = pgEnum('transaction_type', [
  'income',
  'expense',
  'transfer',
]);

export const accountTypeEnum = pgEnum('account_type', [
  'checking',
  'savings',
  'cash',
  'investment',
  'other',
]);

// ---------- TABELAS ----------

// ... imports existentes

// Adicionar householdId nas tabelas relevantes:

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  householdId: text('household_id').references(() => households.id, { onDelete: 'set null' }), // NOVA
  name: text('name').notNull(),
  type: transactionTypeEnum('type').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const financialAccounts = pgTable('financial_accounts', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  householdId: text('household_id').references(() => households.id, { onDelete: 'set null' }), // NOVA
  name: text('name').notNull(),
  type: accountTypeEnum('type').notNull(),
  initialBalance: numeric('initial_balance').default('0'),
  createdAt: timestamp('created_at').defaultNow(),
});

// src/db/schema.ts
export const transactions = pgTable('transactions', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  householdId: text('household_id').references(() => households.id, { onDelete: 'set null' }),
  description: text('description').notNull(),
  amount: numeric('amount').notNull(),
  type: transactionTypeEnum('type').notNull(),
  date: date('date').notNull(),
  source: text('source').notNull().default('manual'),
  categoryId: integer('category_id').references(() => categories.id),
  accountId: integer('account_id').references(() => financialAccounts.id),
  paid: boolean('paid').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
  isRecurring: boolean('is_recurring').notNull().default(false),
  isInvoicePayment: boolean("is_invoice_payment").default(false).notNull(),
  recurringParentId: integer('recurring_parent_id').references(
    (): AnyPgColumn => transactions.id,
    { onDelete: 'cascade' },
  ),
}, (table) => [
  index("idx_transactions_user_date").on(table.userId, table.date),
  index("idx_transactions_household_date").on(table.householdId, table.date),
]);

export const recurringExpenses = pgTable("recurring_expenses", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  householdId: text('household_id').references(() => households.id, { onDelete: 'set null' }), // NOVA
  name: text("name").notNull(),
  amount: numeric("amount").notNull(),
  categoryId: integer("category_id").references(() => categories.id),
  accountId: integer("account_id").references(() => financialAccounts.id),
  dueDay: integer("due_day").notNull(),
  frequency: text("frequency").notNull().default("monthly"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const assets = pgTable("assets", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  householdId: text('household_id').references(() => households.id, { onDelete: 'set null' }), // NOVA
  name: text("name").notNull(),
  ticker: text("ticker"),
  type: text("type").notNull().default("stock"),
  currentPrice: numeric("current_price"),
  quantity: numeric("quantity"),
  averagePrice: numeric("average_price"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const investmentTransactions = pgTable("investment_transactions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  householdId: text('household_id').references(() => households.id, { onDelete: 'set null' }), // NOVA
  assetId: integer("asset_id").notNull().references(() => assets.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  date: date("date").notNull(),
  quantity: numeric("quantity"),
  price: numeric("price"),
  amount: numeric("amount").notNull(),
  fees: numeric("fees").default("0"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Cartões de crédito
export const creditCards = pgTable('credit_cards', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  brand: text('brand'),
  lastFourDigits: text('last_four_digits'), // <-- NOVA COLUNA AQUI
  creditLimit: numeric('credit_limit'),
  dueDay: integer('due_day'),
  closingDay: integer('closing_day'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Compras no cartão de crédito
export const purchases = pgTable('purchases', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  creditCardId: integer('credit_card_id').references(() => creditCards.id),
  description: text('description').notNull(),
  totalAmount: numeric('total_amount').notNull(),
  installments: integer('installments').notNull().default(1),
  firstDueDate: date('first_due_date').notNull(),
  categoryId: integer('category_id').references(() => categories.id),
  createdAt: timestamp('created_at').defaultNow(),
  purchaseDate: date("purchase_date").notNull().defaultNow(), 
  status: varchar("status", { length: 20 }).default("active").notNull(),
}, (table) => [
  index("idx_purchases_card_user").on(table.creditCardId, table.userId),
]);


export const installments = pgTable('installments', {
  id: serial('id').primaryKey(),
  purchaseId: integer('purchase_id')
    .references(() => purchases.id, { onDelete: 'cascade' }) 
    .notNull(),
  number: integer('number').notNull(),
  amount: numeric('amount').notNull(),
  dueDate: date('due_date').notNull(),
  paid: boolean('paid').notNull().default(false),
  paidAt: timestamp('paid_at'),
});

export const categoriesRelations = relations(categories, ({ many }) => ({
  transactions: many(transactions),
  purchases: many(purchases),
}));

export const accountsBankRelations = relations(financialAccounts, ({ many }) => ({
  transactions: many(transactions),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  category: one(categories, {
    fields: [transactions.categoryId],
    references: [categories.id],
  }),
  account: one(financialAccounts, {
    fields: [transactions.accountId],
    references: [financialAccounts.id],
  }),
}));

export const creditCardsRelations = relations(creditCards, ({ many }) => ({
  purchases: many(purchases),
}));

export const purchasesRelations = relations(purchases, ({ one, many }) => ({
  creditCard: one(creditCards, {
    fields: [purchases.creditCardId],
    references: [creditCards.id],
  }),
  category: one(categories, {
    fields: [purchases.categoryId],
    references: [categories.id],
  }),
  installments: many(installments),
}));

export const installmentsRelations = relations(installments, ({ one }) => ({
  purchase: one(purchases, {
    fields: [installments.purchaseId],
    references: [purchases.id],
  }),
}));

export const listTypeEnum = pgEnum("list_type", [
  "supermercado",
  "varejao",
  "acougue",
]);

export const shoppingLists = pgTable("shopping_lists", {
  id: serial('id').primaryKey(),
  name: text("name").notNull(),
  type: listTypeEnum("type").notNull(),
  userId: text("user_id").notNull(), 
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const shoppingItems = pgTable("shopping_items", {
  id: serial('id').primaryKey(),
  listId: serial("list_id")
    .notNull()
    .references(() => shoppingLists.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  quantity: integer("quantity").default(1),
  unit: text("unit"),
  checked: boolean("checked").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ShoppingList = InferSelectModel<typeof shoppingLists>;
export type ShoppingItem = InferSelectModel<typeof shoppingItems>;

export type ShoppingListWithItems = ShoppingList & {
  items: ShoppingItem[];
};

export const recurringPaymentLogs = pgTable("recurring_payment_logs", {
  id: serial("id").primaryKey(),
  recurringExpenseId: integer("recurring_expense_id")
    .notNull()
    .references(() => recurringExpenses.id, { onDelete: "cascade" }),
  month: text("month").notNull(), 
  transactionId: integer("transaction_id")
    .notNull()
    .references(() => transactions.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  uniqueCombination: uniqueIndex("unique_recurring_month").on(table.recurringExpenseId, table.month),
  
}));

export const recurringExpensesRelations = relations(recurringExpenses, ({ one, many }) => ({
  category: one(categories, {
    fields: [recurringExpenses.categoryId],
    references: [categories.id],
  }),
  account: one(financialAccounts, {
    fields: [recurringExpenses.accountId],
    references: [financialAccounts.id],
  }),
  logs: many(recurringPaymentLogs),
}));

export const recurringPaymentLogsRelations = relations(recurringPaymentLogs, ({ one }) => ({
  recurringExpense: one(recurringExpenses, {
    fields: [recurringPaymentLogs.recurringExpenseId],
    references: [recurringExpenses.id],
  }),
  transaction: one(transactions, {
    fields: [recurringPaymentLogs.transactionId],
    references: [transactions.id],
  }),
}));

export const assetsRelations = relations(assets, ({ many }) => ({
  transactions: many(investmentTransactions),
}));

export const investmentTransactionsRelations = relations(investmentTransactions, ({ one }) => ({
  asset: one(assets, {
    fields: [investmentTransactions.assetId],
    references: [assets.id],
  }),
}));

export const households = pgTable("households", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

export const householdMembers = pgTable("household_members", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  householdId: text("household_id")
    .notNull()
    .references(() => households.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("member"),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
}, (table) => ({
  uniqueMembership: uniqueIndex("unique_household_member").on(table.householdId, table.userId),
}));


export const kanbanStatusEnum = pgEnum("kanban_status", [
  "to_do", 
  "in_progress", 
  "pending", 
  "canceled", 
  "done"
])

export const kanbanUrgencyEnum = pgEnum("kanban_urgency", [
  "low", 
  "medium", 
  "high"
])

export const kanbanTasks = pgTable("kanban_tasks", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  
  title: text("title").notNull(),
  description: text("description"),
  
  status: kanbanStatusEnum("status").default("to_do").notNull(),
  urgency: kanbanUrgencyEnum("urgency").default("medium").notNull(),
  
  dueDate: timestamp("due_date", { mode: "string" }),
  
  assignedToId: text("assigned_to_id").references(() => users.id, { 
    onDelete: "set null" 
  }),
  createdById: text("created_by_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
    
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()), 
})

export const creditCardAdjustments = pgTable("credit_card_adjustments", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), 
  creditCardId: integer("credit_card_id")
    .references(() => creditCards.id, { onDelete: "cascade" })
    .notNull(),
  purchaseId: integer("purchase_id")
    .references(() => purchases.id, { onDelete: "set null" }), 
  type: varchar("type", { length: 20 }).notNull(), 
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  date: date("date").notNull(),
  description: varchar("description", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const creditCardAdjustmentsRelations = relations(creditCardAdjustments, ({ one }) => ({
  creditCard: one(creditCards, {
    fields: [creditCardAdjustments.creditCardId],
    references: [creditCards.id],
  }),
  purchase: one(purchases, {
    fields: [creditCardAdjustments.purchaseId],
    references: [purchases.id],
  }),
}));

// ============================================================================
// Tabelas do módulo de Games (Steam + PSN)
// ============================================================================

export const gamePlatformEnum = pgEnum("game_platform", ["steam", "psn"]);

export const games = pgTable("games", {
  id: text("id").primaryKey(),
  platform: gamePlatformEnum("platform").notNull(),
  externalId: text("external_id").notNull(),
  title: text("title").notNull(),
  playtimeMinutes: integer("playtime_minutes").default(0).notNull(),
  playtime2WeeksMinutes: integer("playtime_2weeks_minutes").default(0).notNull(),
  trophiesEarned: integer("trophies_earned").default(0).notNull(),
  trophiesTotal: integer("trophies_total").default(0).notNull(),
  lastPlayedAt: timestamp("last_played_at", { mode: "date" }),
  iconUrl: text("icon_url"),
  coverUrl: text("cover_url"),
  genre: text("genre"),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  rawPayload: jsonb("raw_payload"),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

export const gameSyncState = pgTable("game_sync_state", {
  id: serial("id").primaryKey(),
  platform: gamePlatformEnum("platform").notNull().unique(),
  status: text("status").notNull().default("missing_credentials"),
  message: text("message"),
  syncedAt: timestamp("synced_at", { mode: "date" }),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

export type Game = InferSelectModel<typeof games>;
export type GameSyncState = InferSelectModel<typeof gameSyncState>;


