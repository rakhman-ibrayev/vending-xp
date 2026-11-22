import { useQueryClient } from '@tanstack/react-query'
import { machinesQueries } from './machines.rq'
import { useEventSSE } from '@/lib/sse'

export const useUpdateEvent = () => {
  const queryClient = useQueryClient()

  useEventSSE({
    event: 'update',
    callback: () => {
      console.info('[SSE] Update event received')
      // Machine settings and its products (e.g. a new Kazakh product name);
      // the products query key is nested under the machine's.
      queryClient.invalidateQueries({
        queryKey: machinesQueries.machine().queryKey
      })
    }
  })
}
