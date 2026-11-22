import { ItemSelection } from '@/modules/item-selection'
import { MachineRegistration } from '@/modules/machine-registration'
import { Screen } from '@/modules/screen'

const VendingController = () => {
  return (
    <Screen decor="home">
      <MachineRegistration>
        <ItemSelection />
      </MachineRegistration>
    </Screen>
  )
}

export default VendingController
