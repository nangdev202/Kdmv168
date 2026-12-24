// shadcn/ui toast (Base UI): https://ui.shadcn.com/docs/components/base/toast
// Changed for this app: its own colours, buttons, icons and language, and it follows fullscreen.
import { useEffect, useRef, useState } from 'react'
import { Toast as ToastPrimitive } from '@base-ui/react/toast'
import { useLocation } from 'react-router-dom'
import { useI18n } from '../../i18n'
import { cn } from '../../lib/utils'
import Icon, { type IconName } from '../Icon'

export const toast = ToastPrimitive.createToastManager()

const ICONS: Record<string, [name: IconName, color: string]> = {
  success: ['check', 'bg-lagoon text-white'],
  error: ['close', 'bg-tangerine text-white'],
  info: ['info', 'bg-sun text-ink'],
}

function Toast({ className, ...props }: ToastPrimitive.Root.Props) {
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      className={cn(
        'group/toast pointer-events-auto absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom rounded-2xl border-2 border-ink/10 bg-white text-ink shadow-lg outline-none select-none will-change-transform focus-visible:ring-[3px] focus-visible:ring-grape/50 dark:border-cream/15 dark:bg-[#231a3a] dark:text-cream',
        '[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]',
        'h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))] [transition:transform_500ms_cubic-bezier(0.22,1,0.36,1),opacity_500ms,height_150ms] motion-reduce:transition-none',
        "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
        'data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]',
        'data-limited:opacity-0 data-starting-style:[transform:translateY(150%)]',
        '[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)] data-ending-style:opacity-0',
        'data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]',
        'data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]',
        'data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]',
        'data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]',
        className,
      )}
      {...props}
    />
  )
}

function ToastList() {
  const { t } = useI18n()
  const { toasts } = ToastPrimitive.useToastManager()
  const { pathname } = useLocation()
  const current = useRef(toasts)
  useEffect(() => { current.current = toasts }, [toasts])
  // Undo buttons point at the page that made them, so they go when the page changes.
  useEffect(() => () => current.current.filter((item) => item.actionProps).forEach((item) => toast.close(item.id)), [pathname])

  return toasts.map((item) => {
    const icon = item.type ? ICONS[item.type] : undefined
    return (
      <Toast key={item.id} toast={item}>
        <ToastPrimitive.Content data-slot="toast-content" className="flex h-full items-center gap-3 overflow-hidden p-3 transition-opacity duration-250 data-behind:opacity-0 data-expanded:opacity-100">
          {icon && <span className={`grid size-8 shrink-0 place-items-center rounded-full ${icon[1]}`}><Icon name={icon[0]} className="size-4" /></span>}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <ToastPrimitive.Title className="m-0 font-sans text-base font-semibold break-words" />
            <ToastPrimitive.Description className="m-0 text-sm opacity-80" />
          </div>
          <ToastPrimitive.Action className="btn shrink-0 px-3 py-1" onClick={() => toast.close(item.id)} />
          <ToastPrimitive.Close className="shrink-0 cursor-pointer rounded-full p-1 opacity-80 hover:bg-ink/10 dark:hover:bg-cream/10" aria-label={t.toast.close}>
            <Icon name="close" className="size-4" />
          </ToastPrimitive.Close>
        </ToastPrimitive.Content>
      </Toast>
    )
  })
}

/** A fullscreen element hides the rest of the page, so the messages move inside it. */
function useFullscreenElement() {
  const [element, setElement] = useState<HTMLElement | null>(null)
  useEffect(() => {
    const update = () => setElement(document.fullscreenElement as HTMLElement | null)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  return element
}

export function Toaster() {
  const fullscreen = useFullscreenElement()
  return (
    <ToastPrimitive.Provider toastManager={toast}>
      <ToastPrimitive.Portal data-slot="toast-portal" container={fullscreen ?? document.body}>
        <ToastPrimitive.Viewport data-slot="toast-viewport" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 mx-auto w-auto max-w-sm outline-none sm:right-4 sm:left-auto sm:mx-0 sm:w-full">
          <ToastList />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}
