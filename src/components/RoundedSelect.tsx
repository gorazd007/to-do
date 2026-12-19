import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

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
          className="rounded-select-menu"
          role="listbox"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel ? undefined : selectId}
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
