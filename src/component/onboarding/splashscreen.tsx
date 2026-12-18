import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'

const lastStep = 3

export const SplashScreen = () => {
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (step >= lastStep) return
    const id = setTimeout(() => {
      setStep((s) => s + 1)
    }, 1200)
    return () => clearTimeout(id)
  }, [step])

  return (
    <main className="relative min-h-dvh overflow-hidden bg-primary text-white">
      <div
        className={`absolute inset-x-0 ${step >= 2 ? 'top-50' : 'top-1/2'} -translate-y-1/2 flex flex-col transition-all duration-500 ease-out items-center`}
      >
        <h1 className="text-5xl font-bold tracking-tight">Ajora</h1>
        <p
          className={`mt-2 text-normal uppercase tracking-[0.3em] text-foreground transition-all ease-in-out duration-300 motion-reduce:transition-none ${step >= 1 ? 'opacity-100' : 'opacity-0'}`}
        >
          Lock it. own it
        </p>
      </div>

      {/* CTA section */}
      <div
        className={`absolute inset-x-0 ${step === 3 ? 'top-[35%]' : 'top-[45%]'} flex flex-col items-center transition-all text-center duration-500 ease-in-out ${step >= 2 ? 'opacity-100' : 'opacity-0'}`}
      >
        <h2 className="text-4xl font-bold tracking-tight italic">
          Shop fresh. <br />
          <span className="text-foreground">Lock your price.</span>
        </h2>
        <p className="font-sm w-67 mt-6 tracking-wide text-lg text-center text-gray-300">
          Buy foodstuffs today — or lock in today's price for later. Your
          wallet, your rules.
        </p>
        <div className="mt-6 flex gap-4">
          <button className="flex gap-3 px-6 py-2 items-center justify-center bg-foreground/20 rounded-full border-foreground border">
            <div className="w-2 h-2 rounded-full bg-foreground"></div>
            Price Lock
          </button>
          <button className="flex gap-3 px-6 py-2 items-center justify-center bg-green-500/20 rounded-full border-green-500 border">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            Buy Now
          </button>{' '}
        </div>
      </div>

      {/* Register or Login */}

      <div
        className={`absolute inset-x-0 top-[73%] items-center flex flex-col gap-3 transition-all duration-500 ease-in-out text-gray-300 ${step === 3 ? 'opacity-100' : 'opacity-0'}`}
      >
        <Link
          to="/register"
          disabled
          className="flex gap-3 px-20 py-2 border  border-gray-500  rounded-md hover:bg-foreground/10 hover:border-foreground transition-all duration-300 ease-out"
        >
          Get Started
          <ArrowRight />
        </Link>
        <div>
          Already have an account?{' '}
          <Link to="/login" className="text-foreground italic">
            Sign In
          </Link>
        </div>
      </div>
    </main>
  )
}
