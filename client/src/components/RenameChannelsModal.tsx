import { zodResolver } from '@hookform/resolvers/zod'
import { Fragment } from 'react'
import { useForm } from 'react-hook-form'
import z from 'zod'

import { useForgeMutation } from '@lifeforge/api'
import { useModuleTranslation } from '@lifeforge/localization'
import { FormModal, Grid, IconField, TextField } from '@lifeforge/ui'

import type { RoomSwitchChannel } from '@/providers/RoomSwitchProvider'
import { forgeAPI } from '@/manifest'

const MODULE_NAMESPACE = 'apps.melvinchia3636--home-assistant'

const schema = z.object({
  switch_1: z.string().trim().min(1).max(40),
  switch_2: z.string().trim().min(1).max(40),
  switch_3: z.string().trim().min(1).max(40),
  switch_4: z.string().trim().min(1).max(40),
  switch_1_icon: z.string().trim().min(1).max(100),
  switch_2_icon: z.string().trim().min(1).max(100),
  switch_3_icon: z.string().trim().min(1).max(100),
  switch_4_icon: z.string().trim().min(1).max(100)
})

type ChannelLabels = Record<RoomSwitchChannel, string>
type ChannelIcons = Record<RoomSwitchChannel, string>

const CHANNELS: Array<{
  key: RoomSwitchChannel
  labelKey: string
}> = [
  { key: 'switch_1', labelKey: 'roomSwitch.channels.switch_1' },
  { key: 'switch_2', labelKey: 'roomSwitch.channels.switch_2' },
  { key: 'switch_3', labelKey: 'roomSwitch.channels.switch_3' },
  { key: 'switch_4', labelKey: 'roomSwitch.channels.switch_4' }
]

export type { ChannelIcons, ChannelLabels }

export function RenameChannelsModal({
  data: { labels, icons },
  onClose
}: {
  data: { labels: ChannelLabels; icons: ChannelIcons }
  onClose: () => void
}) {
  const { t } = useModuleTranslation()

  const saveMutation = useForgeMutation(forgeAPI.roomSwitch.saveLabels, {
    action: 'update',
    queryKey: forgeAPI.roomSwitch.key
  })

  const form = useForm({
    defaultValues: {
      switch_1: labels.switch_1,
      switch_2: labels.switch_2,
      switch_3: labels.switch_3,
      switch_4: labels.switch_4,
      switch_1_icon: icons.switch_1,
      switch_2_icon: icons.switch_2,
      switch_3_icon: icons.switch_3,
      switch_4_icon: icons.switch_4
    },
    mode: 'all',
    resolver: zodResolver(schema)
  })

  return (
    <FormModal
      form={form}
      submissionConfig={{
        label: t('buttons.save'),
        icon: 'tabler:device-floppy',
        handler: async data => {
          await saveMutation.mutateAsync(data)
        }
      }}
      uiConfig={{
        title: 'renameChannels',
        icon: 'tabler:pencil',
        namespace: MODULE_NAMESPACE,
        onClose
      }}
    >
      <Grid gap="md" templateCols={{ base: 1, sm: '3fr 2fr' }}>
        {CHANNELS.map(channel => (
          <Fragment key={channel.key}>
            <TextField
              required
              control={form.control}
              icon="tabler:tag"
              label={t(channel.labelKey)}
              name={channel.key}
              namespace={false}
              placeholder={t(channel.labelKey)}
            />
            <IconField
              required
              control={form.control}
              label={t('inputs.icon')}
              name={`${channel.key}_icon`}
              namespace={false}
            />
          </Fragment>
        ))}
      </Grid>
    </FormModal>
  )
}
