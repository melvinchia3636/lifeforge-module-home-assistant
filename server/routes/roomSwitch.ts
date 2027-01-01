import z from 'zod'

import forge from '../forge'
import {
  HOME_ASSISTANT_API_KEY,
  ROOM_SWITCH_CHANNELS,
  ROOM_SWITCH_CONTROL_CHANNELS,
  ROOM_SWITCH_ENTITIES
} from '../constants/entities'
import {
  type HaEntityRegistryEntry,
  HomeAssistantError,
  haFetch,
  haGetEntityRegistryEntries,
  haUpdateEntityRegistryEntry,
  type HaState
} from '../utils/ha'
import { toBoolean } from '../utils/normalize'

const labelsDto = z.object({
  switch_1: z.string(),
  switch_2: z.string(),
  switch_3: z.string(),
  switch_4: z.string()
})

const iconsDto = z.object({
  switch_1: z.string(),
  switch_2: z.string(),
  switch_3: z.string(),
  switch_4: z.string()
})

const DEFAULT_CHANNEL_ICON = 'tabler:power'

const DEFAULT_CHANNEL_LABELS = {
  switch_1: 'Switch 1',
  switch_2: 'Switch 2',
  switch_3: 'Switch 3',
  switch_4: 'Switch 4'
} as const

const roomSwitchDto = z.object({
  switch_1: z.boolean().nullable(),
  switch_2: z.boolean().nullable(),
  switch_3: z.boolean().nullable(),
  switch_4: z.boolean().nullable(),
  backlight: z.boolean().nullable(),
  labels: labelsDto,
  icons: iconsDto,
  updated_at: z.string()
})

function readRegistryLabels(
  entries: Record<string, HaEntityRegistryEntry | null>
) {
  return {
    switch_1:
      entries[ROOM_SWITCH_ENTITIES.switch_1]?.name?.trim() ||
      DEFAULT_CHANNEL_LABELS.switch_1,
    switch_2:
      entries[ROOM_SWITCH_ENTITIES.switch_2]?.name?.trim() ||
      DEFAULT_CHANNEL_LABELS.switch_2,
    switch_3:
      entries[ROOM_SWITCH_ENTITIES.switch_3]?.name?.trim() ||
      DEFAULT_CHANNEL_LABELS.switch_3,
    switch_4:
      entries[ROOM_SWITCH_ENTITIES.switch_4]?.name?.trim() ||
      DEFAULT_CHANNEL_LABELS.switch_4
  }
}

function readRegistryIcons(
  entries: Record<string, HaEntityRegistryEntry | null>
) {
  return {
    switch_1:
      entries[ROOM_SWITCH_ENTITIES.switch_1]?.icon?.trim() ||
      DEFAULT_CHANNEL_ICON,
    switch_2:
      entries[ROOM_SWITCH_ENTITIES.switch_2]?.icon?.trim() ||
      DEFAULT_CHANNEL_ICON,
    switch_3:
      entries[ROOM_SWITCH_ENTITIES.switch_3]?.icon?.trim() ||
      DEFAULT_CHANNEL_ICON,
    switch_4:
      entries[ROOM_SWITCH_ENTITIES.switch_4]?.icon?.trim() ||
      DEFAULT_CHANNEL_ICON
  }
}

export const get = forge
  .query({
    description: 'Get the current state of the Home Assistant room switch',
    lockExempt: true,
    output: {
      OK: roomSwitchDto
    }
  })
  .callback(
    async ({
      db,
      core: {
        api: { getAPIKey }
      },
      response
    }) => {
      const settings = await db.query.settings.findFirst()

      if (!settings) {
        return response.badRequest('Home Assistant is not configured.')
      }

      let token: string

      try {
        token = await getAPIKey(HOME_ASSISTANT_API_KEY)
      } catch {
        return response.badRequest(
          'Home Assistant API key is not configured. Add the "home-assistant" key in Settings → API Keys.'
        )
      }

      try {
        const channelEntityIds = ROOM_SWITCH_CHANNELS.map(
          channel => ROOM_SWITCH_ENTITIES[channel]
        )

        const [states, registryEntries] = await Promise.all([
          haFetch<HaState[]>(settings.base_url, token, '/api/states'),
          haGetEntityRegistryEntries(
            settings.base_url,
            token,
            channelEntityIds
          )
        ])

        const stateMap = new Map(
          states.map(state => [state.entity_id, state])
        )

        return response.ok({
          switch_1: toBoolean(stateMap.get(ROOM_SWITCH_ENTITIES.switch_1)),
          switch_2: toBoolean(stateMap.get(ROOM_SWITCH_ENTITIES.switch_2)),
          switch_3: toBoolean(stateMap.get(ROOM_SWITCH_ENTITIES.switch_3)),
          switch_4: toBoolean(stateMap.get(ROOM_SWITCH_ENTITIES.switch_4)),
          backlight: toBoolean(
            stateMap.get(ROOM_SWITCH_ENTITIES.backlight)
          ),
          labels: readRegistryLabels(registryEntries),
          icons: readRegistryIcons(registryEntries),
          updated_at: new Date().toISOString()
        })
      } catch (error) {
        return response.badRequest(
          error instanceof HomeAssistantError
            ? error.message
            : 'Failed to read the room switch state from Home Assistant.'
        )
      }
    }
  )

export const control = forge
  .mutation({
    description: 'Control a channel on the Home Assistant room switch',
    lockExempt: true,
    input: {
      body: z.object({
        channel: z.enum(ROOM_SWITCH_CONTROL_CHANNELS),
        state: z.boolean()
      })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(
    async ({
      db,
      body: { channel, state },
      core: {
        api: { getAPIKey }
      },
      response
    }) => {
      const settings = await db.query.settings.findFirst()

      if (!settings) {
        return response.badRequest('Home Assistant is not configured.')
      }

      const domain = channel === 'backlight' ? 'light' : 'switch'
      const service = state ? 'turn_on' : 'turn_off'
      const entity = ROOM_SWITCH_ENTITIES[channel]

      let token: string

      try {
        token = await getAPIKey(HOME_ASSISTANT_API_KEY)
      } catch {
        return response.badRequest(
          'Home Assistant API key is not configured. Add the "home-assistant" key in Settings → API Keys.'
        )
      }

      try {
        await haFetch<HaState[]>(
          settings.base_url,
          token,
          `/api/services/${domain}/${service}`,
          {
            method: 'POST',
            body: JSON.stringify({ entity_id: entity })
          }
        )

        return response.noContent()
      } catch (error) {
        return response.badRequest(
          error instanceof HomeAssistantError
            ? error.message
            : 'Failed to send the action to Home Assistant.'
        )
      }
    }
  )

export const saveLabels = forge
  .mutation({
    description:
      'Save custom labels and icons for the Home Assistant room switch channels',
    input: {
      body: z.object({
        switch_1: z.string().trim().min(1).max(40),
        switch_2: z.string().trim().min(1).max(40),
        switch_3: z.string().trim().min(1).max(40),
        switch_4: z.string().trim().min(1).max(40),
        switch_1_icon: z.string().trim().min(1).max(100),
        switch_2_icon: z.string().trim().min(1).max(100),
        switch_3_icon: z.string().trim().min(1).max(100),
        switch_4_icon: z.string().trim().min(1).max(100)
      })
    },
    output: {
      OK: z.object({
        labels: labelsDto,
        icons: iconsDto
      })
    }
  })
  .callback(
    async ({
      db,
      body,
      core: {
        api: { getAPIKey }
      },
      response
    }) => {
      const settings = await db.query.settings.findFirst()

      if (!settings) {
        return response.badRequest('Home Assistant is not configured.')
      }

      const labels = {
        switch_1: body.switch_1.trim(),
        switch_2: body.switch_2.trim(),
        switch_3: body.switch_3.trim(),
        switch_4: body.switch_4.trim()
      }

      const icons = {
        switch_1: body.switch_1_icon.trim(),
        switch_2: body.switch_2_icon.trim(),
        switch_3: body.switch_3_icon.trim(),
        switch_4: body.switch_4_icon.trim()
      }

      let token: string

      try {
        token = await getAPIKey(HOME_ASSISTANT_API_KEY)
      } catch {
        return response.badRequest(
          'Home Assistant API key is not configured. Add the "home-assistant" key in Settings → API Keys.'
        )
      }

      try {
        await Promise.all(
          ROOM_SWITCH_CHANNELS.map(channel =>
            haUpdateEntityRegistryEntry(
              settings.base_url,
              token,
              ROOM_SWITCH_ENTITIES[channel],
              {
                name: labels[channel],
                icon: icons[channel]
              }
            )
          )
        )

        return response.ok({ labels, icons })
      } catch (error) {
        return response.badRequest(
          error instanceof HomeAssistantError
            ? error.message
            : 'Failed to save room switch channels to Home Assistant.'
        )
      }
    }
  )
