import { useQuery, useQueryClient } from '@tanstack/react-query'
import { type ReactNode, createContext, useContext } from 'react'

import type { InferOutput } from '@lifeforge/api'
import { useForgeMutation } from '@lifeforge/api'
import { WithQuery } from '@lifeforge/ui'

import { forgeAPI } from '@/manifest'

export type RoomSwitchStats = InferOutput<typeof forgeAPI.roomSwitch.get>

export type RoomSwitchChannel =
  | 'switch_1'
  | 'switch_2'
  | 'switch_3'
  | 'switch_4'

export type RoomSwitchControlChannel = RoomSwitchChannel | 'backlight'

interface RoomSwitchContextValue {
  stats: RoomSwitchStats
  pending: boolean
  onControl: (channel: RoomSwitchControlChannel, state: boolean) => void
}

const RoomSwitchContext = createContext<RoomSwitchContextValue | null>(null)

export function RoomSwitchProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()

  const statsQueryKey = forgeAPI.roomSwitch.get.key

  const statsQuery = useQuery(
    forgeAPI.roomSwitch.get.queryOptions({ refetchInterval: 10_000 })
  )

  const controlMutation = useForgeMutation(forgeAPI.roomSwitch.control, {
    action: 'update'
  })

  function handleControl(channel: RoomSwitchControlChannel, state: boolean) {
    const previous = queryClient.getQueryData<RoomSwitchStats>(statsQueryKey)

    queryClient.setQueryData<RoomSwitchStats>(statsQueryKey, current =>
      current ? { ...current, [channel]: state } : current
    )

    controlMutation.mutate(
      { channel, state },
      {
        onError: () => {
          if (previous) {
            queryClient.setQueryData(statsQueryKey, previous)
          }

          queryClient.invalidateQueries({ queryKey: statsQueryKey })
        }
      }
    )
  }

  return (
    <WithQuery query={statsQuery}>
      {(stats: RoomSwitchStats) => (
        <RoomSwitchContext
          value={{
            stats,
            pending: controlMutation.isPending,
            onControl: handleControl
          }}
        >
          {children}
        </RoomSwitchContext>
      )}
    </WithQuery>
  )
}

export function useRoomSwitch() {
  const context = useContext(RoomSwitchContext)

  if (!context) {
    throw new Error('useRoomSwitch must be used within a RoomSwitchProvider')
  }

  return context
}
