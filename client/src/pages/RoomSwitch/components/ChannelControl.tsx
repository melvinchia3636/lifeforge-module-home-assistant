import { Button, Flex, Icon, Text, surface } from '@lifeforge/ui'

import { useRoomSwitch } from '../contexts/RoomSwitchProvider'

export function ChannelControl({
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
  const disabled = pending || value === null
  const isOn = value === true

  return (
    <Button
      aria-label={label}
      aria-pressed={isOn}
      aspectRatio="1"
      bg={isOn ? undefined : surface.lightInteractive}
      direction="column"
      disabled={disabled}
      gap="md"
      justify="between"
      p="md"
      r="lg"
      shadow={!isOn}
      variant={isOn ? 'primary' : 'plain'}
      width="100%"
      onClick={() => {
        if (!disabled) {
          onChange(!value)
        }
      }}
    >
      <Flex align="center" flex="1" justify="center">
        <Icon color={isOn ? undefined : 'muted'} icon={icon} size="4em" />
      </Flex>
      <Flex align="center" gap="sm" justify="between" width="100%">
        <Text size="lg" weight="medium">
          {label}
        </Text>
      </Flex>
    </Button>
  )
}
