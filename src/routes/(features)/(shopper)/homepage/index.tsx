import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { getShopperSessionQuery } from '#/shared/auth/auth'
import { toast } from 'sonner'

export const Route = createFileRoute('/(features)/(shopper)/homepage/')({
  loader: async ({ context: { queryClient } }) => {
    const user = await queryClient.ensureQueryData(getShopperSessionQuery())

    if (!user) {
      toast.error('Please login to continue')
      throw redirect({ to: '/login' })
      return
    }
  },
  component: Homepage,
})

function Homepage() {
  const { data: user } = useSuspenseQuery(getShopperSessionQuery())
  // set the user in Auth for ui usage

  return (
    <div>
      Hello back {user?.firstName} {user?.lastName} you're a {user?.role} on
      this app{' '}
    </div>
  )
}
