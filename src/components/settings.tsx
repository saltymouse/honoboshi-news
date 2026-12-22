import { type FC } from 'hono/jsx'
import { getContext } from 'hono/context-storage'
import { getCookie } from 'hono/cookie'

// Each radio's id is `${name}-${value}`, which
// src/styles/settings.css uses to apply the choice.
const SETTINGS = [
  {
    name: 'font',
    label: 'Font size',
    fallback: 'medium',
    options: [
      { value: 'small', label: 'Small' },
      { value: 'medium', label: 'Medium' },
      { value: 'large', label: 'Large' },
    ],
  },
  {
    name: 'layout',
    label: 'Story layout',
    fallback: 'grid',
    options: [
      { value: 'grid', label: 'Grid' },
      { value: 'list', label: 'List' },
    ],
  },
]

/** Choices are saved as cookies in src/client/index.ts, so the server can render them */
export const Settings: FC = () => {
  const c = getContext()

  return (
    // Without autocomplete="off", Firefox restores old choices on reload
    <form id="settings" class="settings" popover="auto" autocomplete="off">
      {SETTINGS.map(({ name, label, fallback, options }) => {
        const saved = getCookie(c, name)
        const current = options.some((o) => o.value === saved) ? saved : fallback

        return (
          <fieldset class="settings__group">
            <legend class="settings__legend">{label}</legend>
            {options.map((option) => (
              <label class="settings__option">
                <input
                  id={`${name}-${option.value}`}
                  type="radio"
                  name={name}
                  value={option.value}
                  checked={option.value === current}
                />
                {option.label}
              </label>
            ))}
          </fieldset>
        )
      })}
    </form>
  )
}
