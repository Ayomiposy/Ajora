import { PhoneInput } from 'react-international-phone'

type PhoneInput = {
  phone: string | undefined
  setPhone: (phone: string) => void
}

export const PhoneNumberInput = ({ phone, setPhone }: PhoneInput) => {
  return (
    <div>
      <PhoneInput
        defaultCountry="ng"
        value={phone}
        onChange={(ph) => setPhone(ph)}
        className="w-full gap-2"
        inputClassName="flex-1 focus:ring focus:ring-foreground!"
        countrySelectorStyleProps={{
          buttonClassName: 'px-2! focus:ring! focus:ring-foreground!',
        }}
      />
    </div>
  )
}
