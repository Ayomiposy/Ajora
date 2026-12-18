import { createFileRoute, redirect } from '@tanstack/react-router'
import { queryOptions, useSuspenseQuery, useQuery } from '@tanstack/react-query'
import { getShopperSession } from '#/shared/auth/auth'
import { SplashScreen } from '@/components/onboarding/splashscreen'

// const getShopperSessionQueryOption = () =>
//   queryOptions({
//     queryKey: ['shopper', 'getSession'],
//     queryFn: () => getShopperSession(),
//   })

export const Route = createFileRoute('/(shopper)/')({
  // loader: async ({ context: { queryClient } }) => {
  //   const user = await queryClient.ensureQueryData(
  //     getShopperSessionQueryOption(),
  //   )
  //   if (!user) throw redirect({ to: '/login' })
  //   return user
  // },
  component: Home,
})

function Home() {
  // const { data: userSession } = useSuspenseQuery(getShopperSessionQueryOption())

  // const { data } = useQuery({
  //   queryKey: ['shopper', 'getSession'],
  //   queryFn: () => getShopperSession(),
  // })

  // const handleCallUser = (e: React.MouseEvent<HTMLButtonElement>) => {
  //   e.preventDefault()
  //   console.log(data)
  // }

  return (
    <div className="">
      <SplashScreen />
    </div>
  )
}
