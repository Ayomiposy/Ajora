import { PhoneNumberInput } from '@/components/ui/phoneInput'
import { PasswordTextInput, TextInput } from '@/components/ui/textInput'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import 'react-international-phone/style.css'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'
import { registerShopper } from '@/lib/shopperAuth/shopperAuth'
import { isApiError } from '#/shared/api/errors'
import { isPhoneValid } from '#/lib/validatePhone'

export const Route = createFileRoute('/(shopper)/(auth)/register')({
  component: RegisterShopper,
})

function RegisterShopper() {
  const [phone, setPhone] = useState<string>('')
  const [whatsAppPhone, setWhatsAppPhone] = useState<string>('')
  const [firstName, setFirstName] = useState<string>('')
  const [lastName, setLastName] = useState<string>('')
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [confirmPassword, setConfirmPassword] = useState<string>('')
  const [whatsappSameAsPhone, setWhatsappSameAsPhone] = useState<boolean>(false)
  const [termsOfService, setTermsOfService] = useState<boolean>(false)
  const [error, setError] = useState<Record<string, string>>({})
  // check if whatsApp and Phone are valid
  const validPhone = isPhoneValid(phone)
  const validWhatsAppPhoone = isPhoneValid(whatsAppPhone)

  useEffect(() => {
    if (whatsappSameAsPhone) {
      setWhatsAppPhone(phone)
    }
  }, [whatsappSameAsPhone])

  // navigation Fn
  const navigate = useNavigate()

  // form validation and phone validation

  const EmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

  const validateRegisterUser = () => {
    const formError: Record<string, string> = {}

    if (!validPhone)
      formError.phone =
        'Please use a valid phone number and a valid country code'

    if (!validWhatsAppPhoone)
      formError.whatsApp = 'Please use a valid phone number'

    if (!firstName.trim()) formError.firstName = 'First Name is required'
    if (!lastName.trim()) formError.lastName = 'Last Name is required'
    if (!email || !EmailRegex.test(email))
      formError.email = 'Please input email in this format: example@email.com'

    if (!password.trim()) formError.password = 'Password is required'
    if (!confirmPassword.trim())
      formError.confirmPassword = 'confirm password is required'
    if (password.trim() !== confirmPassword.trim()) {
      formError.password = 'password must match'
      ;((formError.confirmPassword = 'password must match'),
        toast.error('password and confirm password must match'))
    }
    if (!termsOfService) {
      toast.error('Please accept terms of service to continue')
      formError.termsOfService = 'Please accept terms of service'
    }

    if (Object.keys(formError).length > 0) {
      return formError
    }
  }

  // const Mutation Fn to register user
  const { mutateAsync, isPending } = useMutation({
    mutationFn: registerShopper,
    onSuccess: () => {
      toast.success('Shopper registerd successfully, login to continue')
      navigate({ to: '/login' })
    },

    onError: (er) => {
      isApiError(er)
        ? toast.error(er.message)
        : toast.error('Something went wrong Please try again later')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const err = validateRegisterUser()
    if (err) {
      setError(err)
      // toast.error('fix all form error and continue')s
      return
    }

    mutateAsync({
      payload: {
        firstName,
        lastName,
        phoneNumber: phone,
        whatsappNumber: whatsAppPhone,
        whatsappSameAsPhone: whatsappSameAsPhone,
        email,
        password,
        confirmPassword,
        acceptTerms: termsOfService,
      },
    })
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="w-full">
        <div className="text-center mb-10">
          <h1 className="text-2xl font-bold">Create your Ajora Account</h1>
          <p>Fill in your details</p>
        </div>

        {/* reistration form */}
        {/* first name */}
        <div className="flex flex-col gap-2 mb-4">
          <label htmlFor="fistName">First Name</label>
          <TextInput
            value={firstName}
            setValue={setFirstName}
            name={firstName}
            placeholder="John"
            type="text"
          />
          {error.firstName && (
            <p className="text-sm text-red-500">{error.firstName}</p>
          )}
        </div>
        {/* last Name */}
        <div className="flex flex-col gap-2 mb-4">
          <label htmlFor="lastName">Last Name</label>
          <TextInput
            value={lastName}
            setValue={setLastName}
            name={lastName}
            placeholder="Doe"
            type="text"
          />
          {error.lastName && (
            <p className="text-sm text-red-500">{error.lastName}</p>
          )}
        </div>
        {/* Phone Number input*/}
        <div className="flex flex-col gap-2 mb-4">
          <label htmlFor="lastName">Phone</label>
          <PhoneNumberInput phone={phone} setPhone={setPhone} />
          {error.phone && (
            <div className="text-sm text-red-500">{error.phone}</div>
          )}
        </div>
        {/* Is whatsapp Number */}
        <div className="flex flex-col gap-2 mb-4">
          <label htmlFor="lastName">Is this your WhatsApp Number</label>
          <FieldGroup className="w-full flex flex-row gap-2">
            <Field orientation="horizontal" className="w-fit">
              <Checkbox
                id="whatsapp-same-yes"
                name="terms-checkbox-basic"
                checked={whatsappSameAsPhone}
                onCheckedChange={() => setWhatsappSameAsPhone(true)}
              />
              <FieldLabel htmlFor="whatsapp-same-yes">Yes</FieldLabel>
            </Field>
            <Field orientation="horizontal">
              <Checkbox
                id="whatsapp-smae-no"
                name="terms-checkbox-basic"
                checked={!whatsappSameAsPhone}
                onCheckedChange={() => setWhatsappSameAsPhone(false)}
              />
              <FieldLabel htmlFor="whatsapp-smae-no">No</FieldLabel>
            </Field>
          </FieldGroup>
        </div>

        {/* Whatsapp Phone Number input*/}
        <div className="flex flex-col gap-2 mb-4">
          <label htmlFor="lastName">WhatsApp Phone Number (optional)</label>
          <PhoneNumberInput phone={whatsAppPhone} setPhone={setWhatsAppPhone} />
          {error.whatsApp && (
            <div className="text-sm text-red-500">{error.whatsApp}</div>
          )}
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
          <PasswordTextInput
            value={password}
            setValue={setPassword}
            name="password"
            placeholder="**********"
          />
          {error.password && (
            <p className="text-sm text-red-500">{error.password}</p>
          )}
        </div>

        {/* confirm password */}
        <div className="flex flex-col gap-2 mb-4">
          <label htmlFor="lastName">Confirm Password</label>
          <PasswordTextInput
            value={confirmPassword}
            setValue={setConfirmPassword}
            name="confirmPassword"
            placeholder="**********"
          />
          {error.confirmPassword && (
            <p className="text-sm text-red-500">{error.confirmPassword}</p>
          )}
        </div>

        {/* terms of service */}
        <FieldGroup className="w-full">
          <Field orientation="horizontal" className="items-start">
            <Checkbox
              id="terms-of-service"
              name="terms-of-service"
              className="mt-0.5"
              checked={termsOfService}
              onCheckedChange={() => setTermsOfService(!termsOfService)}
            />
            <FieldLabel
              htmlFor="terms-of-service"
              className="block min-w-0 flex-1 text-sm leading-snug font-normal"
            >
              I agree to the{' '}
              <span className="text-primary">Terms of Service</span> and{' '}
              <span className="text-primary">Privacy Policy</span>
            </FieldLabel>
          </Field>
        </FieldGroup>
        {/* Submit button */}
        <button
          disabled={isPending}
          type="submit"
          className="text-center w-full bg-primary font-bold text-lg py-2 text-white rounded-lg mt-6"
        >
          {isPending ? 'Submitting' : 'Submit'}
        </button>
      </form>
    </div>
  )
}
