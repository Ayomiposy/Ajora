import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(shopper)/(auth)/login')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/(shopper)/login"!</div>
}
