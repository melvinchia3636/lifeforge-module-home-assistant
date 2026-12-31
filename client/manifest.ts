import { lazy } from 'react'

import { createForgeModule } from '@lifeforge/federation'

import type { Contract } from './contract'

const { forgeAPI, ...manifest } = createForgeModule<Contract>({
  subsection: [
    { label: 'Air Purifier', icon: 'tabler:wind', path: '' },
    { label: 'Room Switch', icon: 'tabler:power', path: 'room-switch' }
  ],
  routes: {
    '/': lazy(() => import('@/pages/Purifier')),
    '/room-switch': lazy(() => import('@/pages/RoomSwitch'))
  },
  widgets: [
    () => import('@/pages/Purifier/widgets/Purifier'),
    () => import('@/pages/RoomSwitch/widgets/RoomSwitch')
  ]
})

export default manifest

export { forgeAPI }
