import { PhoneNumberInput } from '#/component/ui/phoneInput'
import { TextInput } from '#/component/ui/textInput'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import 'react-international-phone/style.css'

export const Route = createFileRoute('/(shopper)/(auth)/register')({
  component: RegisterShopper,
})

function RegisterShopper() {
  const [phone, setPhone] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')

  return (
    <div className="lg:p-8 flex justify-between items-center">
      <form className=" lg:w-xl">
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
        <div className="flex flex-col gap-2">
          <label htmlFor="lastName">Phone</label>
          <PhoneNumberInput phone={phone} setPhone={setPhone} />
        </div>
      </form>
    </div>
  )
}
