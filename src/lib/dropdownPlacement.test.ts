import { describe, expect, it } from 'vitest'
import { menuPlacement } from './dropdownPlacement'

describe('menuPlacement', () => {
  it('opens downward when there is room below the button', () => {
    expect(
      menuPlacement({
        buttonTop: 80,
        buttonBottom: 116,
        menuHeight: 120,
        viewportTop: 0,
        viewportBottom: 667,
      }),
    ).toEqual({ dropUp: false, maxHeight: 545 })
  })

  it('opens upward when the menu would go below the screen', () => {
    expect(
      menuPlacement({
        buttonTop: 520,
        buttonBottom: 556,
        menuHeight: 140,
        viewportTop: 0,
        viewportBottom: 667,
      }),
    ).toEqual({ dropUp: true, maxHeight: 514 })
  })
})
