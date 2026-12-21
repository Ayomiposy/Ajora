import { createFileRoute } from '@tanstack/react-router'
import { SplashScreen } from '@/components/onboarding/splashscreen'

export const Route = createFileRoute('/(shopper)/')({
  component: Home,
})

function Home() {
  return (
    <div className="">
      <SplashScreen />
    </div>
  )
}
