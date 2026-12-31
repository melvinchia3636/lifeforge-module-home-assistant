import { Link, useNavigate } from 'react-router'

import type { WidgetConfig } from '@lifeforge/configs'
import { useModuleTranslation } from '@lifeforge/localization'
import {
  Button,
  EmptyStateScreen,
  Grid,
  Scrollbar,
  Widget,
  WithQueryData
} from '@lifeforge/ui'

import { forgeAPI } from '@/manifest'
import { ChannelControl } from '@/pages/RoomSwitch/components/ChannelControl'
import type { RoomSwitchChannel } from '@/pages/RoomSwitch/contexts/RoomSwitchProvider'
import {
  RoomSwitchProvider,
  useRoomSwitch
} from '@/pages/RoomSwitch/contexts/RoomSwitchProvider'

const MODULE_ROUTE = '/melvinchia3636___home_assistant/room-switch'

const CHANNELS: RoomSwitchChannel[] = [
  'switch_1',
  'switch_2',
  'switch_3',
  'switch_4'
]

function EmptyWidget({ description }: { description: string }) {
  const { t } = useModuleTranslation()
  const navigate = useNavigate()

  return (
    <EmptyStateScreen
      smaller
      CTAButtonProps={{
        children: t('buttons.configure'),
        icon: 'tabler:settings',
        namespace: false,
        onClick: () => navigate(MODULE_ROUTE)
      }}
      icon="tabler:power"
      message={{
        title: t('widgets.homeAssistantRoomSwitch.empty.title'),
        description
      }}
    />
  )
}

function RoomSwitchWidgetContent() {
  const { stats, onControl } = useRoomSwitch()

  return (
    <Scrollbar>
      <Grid gap="sm" templateCols={2} width="100%">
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
    </Scrollbar>
  )
}

function RoomSwitchWidget() {
  const { t } = useModuleTranslation()

  return (
    <Widget
      actionComponent={
        <Button
          as={Link}
          icon="tabler:chevron-right"
          namespace={false}
          p="xs"
          to={MODULE_ROUTE}
          variant="plain"
        />
      }
      icon="tabler:power"
      namespace={false}
      title={t('widgets.homeAssistantRoomSwitch.title')}
    >
      <WithQueryData contract={forgeAPI.settings.get}>
        {({ settings }) =>
          settings ? (
            <RoomSwitchProvider>
              <RoomSwitchWidgetContent />
            </RoomSwitchProvider>
          ) : (
            <EmptyWidget
              description={t('widgets.homeAssistantRoomSwitch.empty.description')}
            />
          )
        }
      </WithQueryData>
    </Widget>
  )
}

export default RoomSwitchWidget

export const config: WidgetConfig = {
  id: 'homeAssistantRoomSwitch',
  icon: 'tabler:power',
  minW: 2,
  minH: 3
}
