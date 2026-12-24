import { Component, type ReactNode } from 'react'
import { useI18n } from '../i18n'

/** Shown instead of a blank screen, for example when a page's file can't be downloaded. */
function Crashed() {
  const { t } = useI18n()
  return (
    <div role="alert" className="card mx-auto mt-10 max-w-md text-center">
      <h1 className="text-3xl font-extrabold">{t.crash.title}</h1>
      <p className="my-4 opacity-80">{t.crash.blurb}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" className="btn btn-primary" onClick={() => location.reload()}>{t.crash.reload}</button>
        <a href="/" className="btn">{t.notFound.back}</a>
      </div>
    </div>
  )
}

export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <Crashed /> : this.props.children
  }
}
