import { Flex, Grid } from '@lifeforge/ui'

import { ModulePageLayout } from '@/components/ModulePageLayout'
import { dashboardGrid } from './dashboardGrid.css'
import { PurifierProvider } from './contexts/PurifierProvider'
import { AirQualityMetricsSection } from './sections/AirQualityMetricsSection'
import { AirQualitySection } from './sections/AirQualitySection'
import { ControlsSection } from './sections/ControlsSection'
import { EnvironmentSection } from './sections/EnvironmentSection'
import { HistorySection } from './sections/HistorySection'
import { ModeSection } from './sections/ModeSection'
import { PowerSection } from './sections/PowerSection'
import { StatusSection } from './sections/StatusSection'

function HomeAssistant() {
  return (
    <ModulePageLayout>
      <PurifierProvider>
        <Grid
          className={dashboardGrid}
          flex="none"
          minHeight="100%"
          pb="2xl"
          width="100%"
        >
          <Flex
            align="center"
            direction="column"
            gap="md"
            gridArea="airQuality"
            justify="center"
            minHeight="240px"
            r="lg"
          >
            <AirQualitySection />
            <AirQualityMetricsSection />
            <PowerSection />
            <ModeSection />
          </Flex>
          <ControlsSection />
          <StatusSection />
          <HistorySection />
          <EnvironmentSection />
        </Grid>
      </PurifierProvider>
    </ModulePageLayout>
  )
}

export default HomeAssistant
