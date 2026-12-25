import { useEffect, type ReactNode } from 'react'

export default function Page({ title, blurb, children }: { title: string; blurb?: string; children: ReactNode }) {
  useEffect(() => { document.title = `${title} · Kdmv` }, [title])
  return (
    <>
      <div className="page-head py-6 text-center lg:py-3">
        <h1 className="text-4xl font-extrabold text-balance sm:text-5xl">{title}</h1>
        {blurb && <p className="mx-auto mt-3 max-w-2xl text-lg text-balance opacity-80 sm:text-xl lg:mt-1 lg:text-lg">{blurb}</p>}
      </div>
      {children}
    </>
  )
}
