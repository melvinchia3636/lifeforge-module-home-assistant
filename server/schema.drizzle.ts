import { type RelationsBuilder } from 'drizzle-orm'
import { text, uuid } from 'drizzle-orm/pg-core'

import { createModuleTable } from '@lifeforge/drizzle'

const pgTable = createModuleTable()

export const homeAssistantSettings = pgTable('settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  base_url: text('base_url').notNull()
})

export const tables = { settings: homeAssistantSettings }

export const relations = (_r: RelationsBuilder<typeof tables>) => ({})
