import { TextInput } from '#/components/ui/textInput'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Checkbox } from '@/components/ui/checkbox'
import GoogleIcon from '../../../../assest/svgs/google svg.svg?react'
import { useMutation } from '@tanstack/react-query'
import { loginShopper } from '#/lib/shopperAuth/shopperAuth'
import { toast } from 'sonner'
import { isApiError } from '#/shared/api/errors'

export const Route = createFileRoute('/(shopper)/(auth)/login')({
  component: LoginShopper,
})

function LoginShopper() {
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [rememberMe, setRememberMe] = useState<boolean>(false)
  const [error, setError] = useState<Record<string, string>>({})

  const EmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

  const validateLoginUser = () => {
    const formError: Record<string, string> = {}

    if (!email || !EmailRegex.test(email))
      formError.email = 'Please input email in this format: example@email.com'

    if (!password.trim()) formError.password = 'Password is required'

    if (Object.keys(formError).length > 0) {
      return formError
    }
  }

  const navigate = useNavigate()

  const { mutateAsync, isPending } = useMutation({
    mutationFn: loginShopper,
    onSuccess: (data) => {
      const message = data?.message ?? 'Login successful'
      toast.success(message)
      navigate({ to: '/homepage' })
    },

    onError: (data) => {
      isApiError(data)
        ? toast.error(data.message)
        : toast.error('Something went wrong Please try again later')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const err = validateLoginUser()
    if (err) {
      setError(err)
      // toast.error('fix all form error and continue')s
      return
    }

    mutateAsync({
      payload: {
        email,
        password,
        rememberMe,
      },
    })
  }

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col">
      <form onSubmit={handleSubmit} className="w-full">
        <div className="text-center mb-10">
          <h1 className="text-2xl font-bold">Welcome Back!</h1>
          <p>Glad to see you again</p>
        </div>

        {/* Email  */}
        <div className="flex flex-col gap-2 mb-4">
          <label htmlFor="lastName">Email</label>
          <TextInput
            value={email}
            setValue={setEmail}
            name={email}
            placeholder="example@gmail.com"
            type="text"
          />
          {error.email && <p className="text-sm text-red-500">{error.email}</p>}
        </div>

        {/* password */}
        <div className="flex flex-col gap-2 mb-4">
          <label htmlFor="lastName">Password</label>
          <TextInput
            value={password}
            setValue={setPassword}
            name="password"
            placeholder="**********"
            type="password"
          />
          {error.password && (
            <p className="text-sm text-red-500">{error.password}</p>
          )}
        </div>

        {/* Remeber me and forget password */}
        <div className="flex flex-wrap justify-between items-center gap-x-4 gap-y-2">
          <FieldGroup className="w-fit flex flex-row gap-2 shrink-0">
            <Field orientation="horizontal" className="w-fit">
              <Checkbox
                id="remember-me"
                name="remember-me"
                checked={rememberMe}
                onCheckedChange={() => setRememberMe(!rememberMe)}
              />
              <FieldLabel htmlFor="remember-me" className="whitespace-nowrap">
                Remember me
              </FieldLabel>
            </Field>
          </FieldGroup>

          <Link to={'/forgotPassword'} className="text-foreground w-fit">
            Forgot Password?
          </Link>
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="text-center w-full bg-primary font-bold text-lg py-2 text-white rounded-lg mt-6"
        >
          {isPending ? 'Signing In' : 'Sign In'}
        </button>
      </form>
      {/* Sign In with Google/whatsapp */}
      <div className="mt-12 flex flex-col w-full">
        <div className="flex px-2 gap-3 w-full items-center">
          <div className="h-px flex-1 bg-gray-500" />
          <span className="text-md font-medium whitespace-nowrap shrink-0">
            or Sign In with
          </span>
          <div className="h-px flex-1 bg-gray-500" />
        </div>
        {/* google and Number Button */}
        <button className="text-center w-full border cursor-pointer border-gray-500 font-semibold py-2 rounded-lg mt-6">
          Sign in with Phone Number
        </button>
        <button className="text-center w-full cursor-pointer py-2 border flex items-center gap-3 justify-center border-gray-500 font-semibold rounded-lg mt-4">
          <GoogleIcon />
          Sign in with Google
        </button>
      </div>

      <div className="mt-10 text-center">
        <p>
          Don't have an account?{' '}
          <span>
            {' '}
            <Link to="/register" className="text-primary font-semibold">
              Sign Up
            </Link>
          </span>
        </p>
        <p className="text-primary font-semibold mt-3">
          By continuining you agree with our{' '}
          <span className="underline">Terms of services</span> and{' '}
          <span className="underline">Privacy Policy</span>
        </p>
      </div>
    </div>
  )
}
