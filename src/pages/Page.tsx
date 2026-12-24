import { useEffect, type ReactNode } from 'react'

export default function Page({ title, blurb, children }: { title: string; blurb?: string; children: ReactNode }) {
  useEffect(() => { document.title = `${title} · Kdmv` }, [title])
  return (
    <>
      <div className="py-6 text-center">
        <h1 className="text-4xl font-extrabold sm:text-5xl">{title}</h1>
        {blurb && <p className="mx-auto mt-2 max-w-xl opacity-70">{blurb}</p>}
      </div>
      {children}
    </>
  )
}
