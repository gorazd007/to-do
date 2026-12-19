import { useState, type FormEvent } from 'react'
import { useTodos } from '../context/useTodos'
import { t } from '../i18n/t'

// Adds a custom list name to the store.
export function NewListForm() {
  const { addList } = useTodos()
  const [name, setName] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    addList(name)
    setName('')
  }

  return (
    <form className="new-list-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="new-list-name">
        {t('list.new')}
      </label>
      <input
        id="new-list-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder={t('list.newPlaceholder')}
      />
      <button type="submit">{t('list.add')}</button>
    </form>
  )
}
