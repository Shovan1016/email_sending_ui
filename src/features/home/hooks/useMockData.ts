import { useQuery } from '@tanstack/react-query'

interface MockItem {
  id: number
  title: string
  description: string
  tag: string
}

async function fetchMockData(): Promise<MockItem[]> {
  // Simulates a 1.5s network round-trip to demonstrate loading states
  await new Promise((resolve) => setTimeout(resolve, 1500))
  return [
    {
      id: 1,
      title: 'Violet Horizon',
      description: 'Neon-lit edges of innovation, crafted for scale.',
      tag: 'Design',
    },
    {
      id: 2,
      title: 'Teal Cascade',
      description: 'Data flows like a waterfall — typed and predictable.',
      tag: 'Data',
    },
    {
      id: 3,
      title: 'Dark Matter',
      description: 'What lies between the components holds the universe together.',
      tag: 'Core',
    },
  ]
}

export function useMockData() {
  return useQuery({
    queryKey: ['mock-data'],
    queryFn: fetchMockData,
    staleTime: 5 * 60 * 1000,
  })
}
