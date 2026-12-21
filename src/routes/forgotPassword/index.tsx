import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/forgotPassword/')({
  component: ForgetPassword,
})

function ForgetPassword() {
  return <div>Hello "/forgotPassword/"!</div>
}
