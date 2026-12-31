import dayjs from 'dayjs'

import { useModuleTranslation } from '@lifeforge/localization'
import {
  COLORS,
  MetadataRow,
  MetadataSection,
  Stack,
  TagChip,
  Text
} from '@lifeforge/ui'

import { usePurifier } from '@/pages/Purifier/contexts/PurifierProvider'
import { formatNumber } from '@/pages/Purifier/utils/format'

export function StatusSection() {
  const { t } = useModuleTranslation()
  const { stats } = usePurifier()

  const hasFault = stats.fault !== 'No Faults'

  const rows = [
    {
      key: 'fault',
      icon: 'tabler:alert-circle',
      value: (
        <TagChip
          color={hasFault ? COLORS['red-500'] : COLORS['green-500']}
          label={stats.fault}
          size="sm"
          variant="outlined"
        />
      )
    },
    {
      key: 'airQuality',
      icon: 'tabler:leaf',
      value: (
        <Text weight="medium">{stats.air_quality ?? t('status.unknown')}</Text>
      )
    },
    {
      key: 'filterLife',
      icon: 'tabler:filter',
      value: <Text weight="medium">{formatNumber(stats.filter_life)}%</Text>
    },
    {
      key: 'motorRpm',
      icon: 'tabler:gauge',
      value: <Text weight="medium">{formatNumber(stats.motor_rpm)}</Text>
    },
    {
      key: 'lastUpdated',
      icon: 'tabler:clock',
      value: (
        <Text weight="medium">
          {dayjs(stats.updated_at).format('MMM D, HH:mm')}
        </Text>
      )
    }
  ]

  return (
    <Stack gap="sm" gridArea="status" height="100%" minWidth="0">
      <MetadataSection
        cardProps={{ flex: '1' }}
        flex="1"
        title={t('status.title')}
      >
        {rows.map(({ key, icon, value }) => (
          <MetadataRow key={key} icon={icon} label={t(`stats.${key}`)}>
            {value}
          </MetadataRow>
        ))}
      </MetadataSection>
      <Text color="muted" size="sm">
        * {t('status.description')}
      </Text>
    </Stack>
  )
}
