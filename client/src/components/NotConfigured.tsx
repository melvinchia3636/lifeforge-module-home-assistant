import { useModuleTranslation } from '@lifeforge/localization'
import { EmptyStateScreen, ModuleHeader, useModalStore } from '@lifeforge/ui'

import { ConfigureModal } from './ConfigureModal'

export function NotConfigured() {
  const { t } = useModuleTranslation()
  const { open } = useModalStore()

  return (
    <>
      <ModuleHeader />
      <EmptyStateScreen
        CTAButtonProps={{
          children: t('buttons.configure'),
          icon: 'tabler:settings',
          namespace: false,
          onClick: () => open(ConfigureModal, { initialData: null })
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
