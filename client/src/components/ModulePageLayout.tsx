import { useQuery } from '@tanstack/react-query'
import {
  type ReactNode,
  createContext,
  useContext,
  useState
} from 'react'

import {
  ContextMenu,
  ContextMenuItem,
  ModuleHeader,
  WithQuery,
  useModalStore
} from '@lifeforge/ui'

import { forgeAPI } from '@/manifest'
import { ConfigureModal } from './ConfigureModal'
import { NotConfigured } from './NotConfigured'

const HeaderExtraContext = createContext<
  ((node: ReactNode) => void) | null
>(null)

export function ModulePageLayout({ children }: { children: ReactNode }) {
  const { open } = useModalStore()
  const [headerExtra, setHeaderExtra] = useState<ReactNode>(null)
  const settingsQuery = useQuery(forgeAPI.settings.get.queryOptions())

  return (
    <HeaderExtraContext value={setHeaderExtra}>
      <WithQuery query={settingsQuery}>
        {({ settings }) =>
          settings ? (
            <>
              <ModuleHeader
                trailing={
                  <ContextMenu>
                    <ContextMenuItem
                      icon="tabler:settings"
                      label="buttons.configure"
                      onClick={() =>
                        open(ConfigureModal, { initialData: settings })
                      }
                    />
                    {headerExtra}
                  </ContextMenu>
                }
              />
              {children}
            </>
          ) : (
            <NotConfigured />
          )
        }
      </WithQuery>
    </HeaderExtraContext>
  )
}

export function useHeaderExtra() {
  const context = useContext(HeaderExtraContext)

  if (!context) {
    throw new Error('useHeaderExtra must be used within a ModulePageLayout')
  }

  return context
}
