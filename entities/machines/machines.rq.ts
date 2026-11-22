import { getMachine, getMachineProducts } from '@/lib/api'
import VendingMachineAPI from '@/services/vending-machine'
import { parseShelfLayout } from '@/services/xp-frame'

export const machinesQueries = {
  all: () => ['machines'],

  machine: () => ({
    queryKey: [...machinesQueries.all(), 'current'],
    queryFn: async () => {
      const res = await getMachine()

      // The hardware layer maps slots to motor addresses through the layout.
      VendingMachineAPI.setShelfLayout(
        parseShelfLayout(res.data.data?.shelf_layout)
      )

      return res
    }
  }),

  machineProducts: () => ({
    queryKey: [...machinesQueries.machine().queryKey, 'products'],
    queryFn: getMachineProducts
  })
}
