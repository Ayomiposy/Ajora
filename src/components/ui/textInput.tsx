type InputType = {
  value: string | undefined
  setValue: (input: string) => void
  type: string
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
