import { useEffect } from 'react'

import { useModuleTranslation } from '@lifeforge/localization'
import {
  ContextMenuItem,
  Flex,
  Grid,
  Stack,
  useModalStore
} from '@lifeforge/ui'

import { ModulePageLayout, useHeaderExtra } from '@/components/ModulePageLayout'
import { ChannelControl } from './components/ChannelControl'
import { RenameChannelsModal } from './components/RenameChannelsModal'
import type { RoomSwitchChannel } from './contexts/RoomSwitchProvider'
import {
  RoomSwitchProvider,
  useRoomSwitch
} from './contexts/RoomSwitchProvider'

const CHANNELS: RoomSwitchChannel[] = [
  'switch_1',
  'switch_2',
  'switch_3',
  'switch_4'
]

function RoomSwitchContent() {
  const { t } = useModuleTranslation()
  const { open } = useModalStore()
  const { stats, onControl } = useRoomSwitch()
  const setHeaderExtra = useHeaderExtra()

  useEffect(() => {
    setHeaderExtra(
      <ContextMenuItem
        icon="tabler:pencil"
        label={t('buttons.renameChannels')}
        namespace={false}
        onClick={() =>
          open(RenameChannelsModal, {
            labels: stats.labels,
            icons: stats.icons
          })
        }
      />
    )

    return () => setHeaderExtra(null)
  }, [stats.labels, stats.icons, open, t, setHeaderExtra])

  return (
    <Flex
      align="center"
      direction="column"
      flex="1"
      minHeight="0"
      width="100%"
    >
      <Stack
        gap="md"
        maxWidth="64em"
        pb="2xl"
        style={{ marginBlock: 'auto' }}
        width="100%"
      >
        <Grid gap="md" templateCols={2}>
          {CHANNELS.map(channel => (
            <ChannelControl
              key={channel}
              icon={stats.icons[channel]}
              label={stats.labels[channel]}
              value={stats[channel]}
              onChange={state => onControl(channel, state)}
            />
          ))}
        </Grid>
      </Stack>
    </Flex>
  )
}

function RoomSwitch() {
  return (
    <ModulePageLayout>
      <RoomSwitchProvider>
        <RoomSwitchContent />
      </RoomSwitchProvider>
    </ModulePageLayout>
  )
}

export default RoomSwitch
