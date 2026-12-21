import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/(shopper)/(auth)')({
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
      <section className="flex flex-1 justify-center items-start lg:items-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-lg">
          <Outlet />
        </div>
      </section>
    </main>
  )
}
