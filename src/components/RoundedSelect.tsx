import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'
import { menuPlacement, type MenuPlacement } from '../lib/dropdownPlacement'

export type RoundedSelectOption = {
  value: string
  label: string
}

type RoundedSelectProps = {
  id?: string
  value: string
  options: RoundedSelectOption[]
  onChange: (value: string) => void
  ariaLabel?: string
  className?: string
}

// Reads the visible screen area, including a mobile keyboard if it is open.
function viewportBox(): { top: number; bottom: number } {
  const viewport = window.visualViewport
  if (!viewport) {
    return { top: 0, bottom: window.innerHeight }
  }
  return {
    top: viewport.offsetTop,
    bottom: viewport.offsetTop + viewport.height,
  }
}

// Custom dropdown with rounded closed control and rounded open menu.
export function RoundedSelect({
  id,
  value,
  options,
  onChange,
  ariaLabel,
  className = '',
}: RoundedSelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [placement, setPlacement] = useState<MenuPlacement>({
    dropUp: false,
    maxHeight: 240,
  })
  const selected = options.find((option) => option.value === value) ?? options[0]

  useEffect(() => {
    if (!open) {
      return
    }

    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [open])

  useLayoutEffect(() => {
    if (!open) {
      return
    }

    function updatePlacement() {
      const root = rootRef.current
      const button = root?.querySelector('.rounded-select-button')
      const menu = root?.querySelector('.rounded-select-menu')
      if (!(button instanceof HTMLElement) || !(menu instanceof HTMLElement)) {
        return
      }

      const rect = button.getBoundingClientRect()
      const viewport = viewportBox()
      setPlacement(
        menuPlacement({
          buttonTop: rect.top,
          buttonBottom: rect.bottom,
          menuHeight: menu.scrollHeight,
          viewportTop: viewport.top,
          viewportBottom: viewport.bottom,
        }),
      )
    }

    updatePlacement()
    window.addEventListener('resize', updatePlacement)
    window.addEventListener('scroll', updatePlacement, true)
    window.visualViewport?.addEventListener('resize', updatePlacement)
    window.visualViewport?.addEventListener('scroll', updatePlacement)
    return () => {
      window.removeEventListener('resize', updatePlacement)
      window.removeEventListener('scroll', updatePlacement, true)
      window.visualViewport?.removeEventListener('resize', updatePlacement)
      window.visualViewport?.removeEventListener('scroll', updatePlacement)
    }
  }, [open, options.length])

  function choose(nextValue: string) {
    onChange(nextValue)
    setOpen(false)
  }

  function handleButtonKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape') {
      setOpen(false)
    }
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setOpen(true)
    }
  }

  const menuStyle: CSSProperties = { maxHeight: placement.maxHeight }

  return (
    <div className={`rounded-select ${className}`.trim()} ref={rootRef}>
      <button
        id={selectId}
        type="button"
        className="rounded-select-button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={handleButtonKey}
      >
        <span>{selected?.label}</span>
        <span className="rounded-select-caret" aria-hidden="true">
          ▾
        </span>
      </button>
      {open ? (
        <ul
          className={
            placement.dropUp
              ? 'rounded-select-menu is-up'
              : 'rounded-select-menu'
          }
          role="listbox"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel ? undefined : selectId}
          style={menuStyle}
        >
          {options.map((option) => (
            <li key={option.value} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                className={
                  option.value === value
                    ? 'rounded-select-option is-selected'
                    : 'rounded-select-option'
                }
                onClick={() => choose(option.value)}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
