import { PhoneNumberInput } from '@/components/ui/phoneInput'
import { TextInput } from '@/components/ui/textInput'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import 'react-international-phone/style.css'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'

export const Route = createFileRoute('/(shopper)/(auth)/register')({
  component: RegisterShopper,
})

function RegisterShopper() {
  const [phone, setPhone] = useState<string | undefined>('')
  const [whatsAppPhone, setWhatsAppPhone] = useState<string | undefined>('')
  const [firstName, setFirstName] = useState<string | undefined>('')
  const [lastName, setLastName] = useState<string | undefined>('')
  const [email, setEmail] = useState<string | undefined>('')
  const [password, setPassword] = useState<string | undefined>('')
  const [confirmPassword, setConfirmPassword] = useState<string | undefined>('')
  const [whatsappSameAsPhone, setWhatsappSameAsPhone] = useState<boolean>(false)
  const [termsOfService, setTermsOfService] = useState<boolean>(false)

  return (
    <div className="lg:p-8 flex justify-between items-center">
      <form className=" lg:w-lg">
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
        </div>
        {/* Phone Number input*/}
        <div className="flex flex-col gap-2 mb-4">
          <label htmlFor="lastName">Phone</label>
          <PhoneNumberInput phone={phone} setPhone={setPhone} />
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
        </div>

        {/* confirm password */}
        <div className="flex flex-col gap-2 mb-4">
          <label htmlFor="lastName">Confirm Password</label>
          <TextInput
            value={confirmPassword}
            setValue={setConfirmPassword}
            name="confirmPassword"
            placeholder="**********"
            type="password"
          />
        </div>

        {/* terms of service */}
        <FieldGroup className="w-full flex flex-row gap-2">
          <Field orientation="horizontal" className="w-fit">
            <Checkbox
              id="terms-of-service"
              name="terms-of-service"
              checked={termsOfService}
              onCheckedChange={() => setTermsOfService(!termsOfService)}
            />
            <FieldLabel htmlFor="terms-of-service">
              I agree to the{' '}
              <span className="text-primary">Terms of Service</span> and{' '}
              <span className="text-primary">Privacy Policy</span>
            </FieldLabel>
          </Field>
        </FieldGroup>
        {/* Submit button */}
        <button className="text-center w-full bg-primary font-bold text-lg py-2 text-white rounded-lg mt-6">
          Submit
        </button>
      </form>
    </div>
  )
}
