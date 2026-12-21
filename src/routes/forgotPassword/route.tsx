import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/forgotPassword')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className="flex min-h-dvh w-full">
      <section className="flex-1 bg-primary text-white justify-center items-center hidden lg:flex">
        <div
          className={` flex flex-col transition-all duration-500 ease-out items-center`}
        >
          <h1 className="text-5xl font-bold tracking-tight">Ajora</h1>
          <p
            className={`mt-2 text-normal uppercase tracking-[0.3em] text-foreground transition-all ease-in-out duration-300 motion-reduce:transition-none`}
          >
            Lock it. own it
          </p>
        </div>
      </section>
      <section className="flex-1 min-w-0 w-full flex justify-center items-center">
        <Outlet />
      </section>
    </main>
  )
}
