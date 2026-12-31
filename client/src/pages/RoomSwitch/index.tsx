import { useQuery } from '@tanstack/react-query'

import { useModuleTranslation } from '@lifeforge/localization'
import {
  Card,
  ContextMenu,
  ContextMenuItem,
  EmptyStateScreen,
  Flex,
  Grid,
  Icon,
  ModuleHeader,
  Stack,
  Text,
  WithQuery,
  surface,
  useModalStore,
  usePersonalization
} from '@lifeforge/ui'

import { forgeAPI } from '@/manifest'
import { ConfigureModal } from '@/components/ConfigureModal'
import {
  type RoomSwitchChannel,
  RoomSwitchProvider,
  useRoomSwitch
} from '@/providers/RoomSwitchProvider'
import {
  type ChannelIcons,
  type ChannelLabels,
  RenameChannelsModal
} from '@/components/RenameChannelsModal'

const CHANNELS: Array<{
  key: RoomSwitchChannel
  labelKey: string
}> = [
  { key: 'switch_1', labelKey: 'roomSwitch.channels.switch_1' },
  { key: 'switch_2', labelKey: 'roomSwitch.channels.switch_2' },
  { key: 'switch_3', labelKey: 'roomSwitch.channels.switch_3' },
  { key: 'switch_4', labelKey: 'roomSwitch.channels.switch_4' }
]

function useChannelLabels(): ChannelLabels {
  const { t } = useModuleTranslation()
  const { stats } = useRoomSwitch()

  return {
    switch_1: stats.labels.switch_1 ?? t('roomSwitch.channels.switch_1'),
    switch_2: stats.labels.switch_2 ?? t('roomSwitch.channels.switch_2'),
    switch_3: stats.labels.switch_3 ?? t('roomSwitch.channels.switch_3'),
    switch_4: stats.labels.switch_4 ?? t('roomSwitch.channels.switch_4')
  }
}

function useChannelIcons(): ChannelIcons {
  const { stats } = useRoomSwitch()

  return {
    switch_1: stats.icons.switch_1 ?? 'tabler:power',
    switch_2: stats.icons.switch_2 ?? 'tabler:power',
    switch_3: stats.icons.switch_3 ?? 'tabler:power',
    switch_4: stats.icons.switch_4 ?? 'tabler:power'
  }
}

function ChannelControl({
  label,
  icon,
  value,
  onChange
}: {
  label: string
  icon: string
  value: boolean | null
  onChange: (state: boolean) => void
}) {
  const { pending } = useRoomSwitch()
  const { getMostReadableColor } = usePersonalization()
  const disabled = pending || value === null
  const isOn = value === true

  return (
    <Card
      isInteractive
      aria-label={label}
      aria-pressed={isOn}
      as="button"
      aspectRatio="1"
      bg={
        isOn
          ? {
              base: 'custom-500',
              dark: 'custom-500',
              hover: 'custom-600',
              darkHover: 'custom-400'
            }
          : surface.light
      }
      direction="column"
      disabled={disabled}
      gap="md"
      style={{
        border: 0,
        color: isOn ? getMostReadableColor() : 'inherit',
        cursor: disabled ? 'not-allowed' : 'pointer',
        font: 'inherit',
        opacity: disabled ? 0.6 : undefined,
        textAlign: 'inherit'
      }}
      type="button"
      onClick={() => {
        if (!disabled) {
          onChange(!value)
        }
      }}
    >
      <Flex align="center" flex="1" justify="center">
        <Icon color={isOn ? undefined : 'muted'} icon={icon} size="4em" />
      </Flex>
      <Flex align="center" gap="sm" justify="between">
        <Text size="lg" weight="medium">
          {label}
        </Text>
      </Flex>
    </Card>
  )
}

function RoomSwitchControls() {
  const { stats, onControl } = useRoomSwitch()
  const labels = useChannelLabels()
  const icons = useChannelIcons()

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
              key={channel.key}
              icon={icons[channel.key]}
              label={labels[channel.key]}
              value={stats[channel.key]}
              onChange={state => onControl(channel.key, state)}
            />
          ))}
        </Grid>
      </Stack>
    </Flex>
  )
}

function RoomSwitchContent() {
  const { t } = useModuleTranslation()
  const { open } = useModalStore()
  const labels = useChannelLabels()
  const icons = useChannelIcons()

  return (
    <>
      <ModuleHeader
        trailing={
          <ContextMenu>
            <ContextMenuItem
              icon="tabler:pencil"
              label={t('buttons.renameChannels')}
              namespace={false}
              onClick={() =>
                open(RenameChannelsModal, { labels, icons })
              }
            />
          </ContextMenu>
        }
      />
      <RoomSwitchControls />
    </>
  )
}

function RoomSwitch() {
  const { t } = useModuleTranslation()
  const { open } = useModalStore()
  const settingsQuery = useQuery(forgeAPI.settings.get.queryOptions())

  return (
    <WithQuery query={settingsQuery}>
      {({ settings }) =>
        settings ? (
          <RoomSwitchProvider>
            <RoomSwitchContent />
          </RoomSwitchProvider>
        ) : (
          <>
            <ModuleHeader />
            <EmptyStateScreen
              CTAButtonProps={{
                children: t('buttons.configure'),
                icon: 'tabler:settings',
                namespace: false,
                onClick: () =>
                  open(ConfigureModal, { initialData: null })
              }}
              icon="tabler:plug-connected"
              message={{
                title: t('noConnection.title'),
                description: t('noConnection.description')
              }}
            />
          </>
        )
      }
    </WithQuery>
  )
}

export default RoomSwitch
