import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'

type InputType = {
  value: string | undefined
  setValue: (input: string) => void
  type: string
  name?: string
  placeholder?: string
}

type PasswordInputType = {
  value: string | undefined
  setValue: (input: string) => void
  name?: string
  placeholder?: string
}

export const TextInput = ({
  value,
  setValue,
  name,
  type,
  placeholder,
}: InputType) => {
  return (
    <input
      type={type}
      name={name}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder={placeholder}
      className="px-3 py-2 border border-gray-300 outline-none focus:ring focus:ring-foreground rounded-lg"
    />
  )
}

export const PasswordTextInput = ({
  value,
  setValue,
  name,
  placeholder,
}: PasswordInputType) => {
  const [show, setShow] = useState(false)

  return (
    <div className="flex justify-between item-center px-3 py-2 border border-gray-300 outline-none focus:ring focus:ring-foreground rounded-lg">
      <input
        type={show ? 'text' : 'password'}
        name={name}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="outline-none flex-2"
      />

      <button
        type="button"
        className="cursor-pointer"
        onClick={() => setShow(!show)}
      >
        {show ? <Eye /> : <EyeOff />}
      </button>
    </div>
  )
}
