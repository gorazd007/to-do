const MENU_GAP = 6
const MIN_MENU_HEIGHT = 48

export type MenuPlacement = {
  dropUp: boolean
  maxHeight: number
}

type MenuPlacementInput = {
  buttonTop: number
  buttonBottom: number
  menuHeight: number
  viewportTop: number
  viewportBottom: number
}

// Opens the menu upward when it would spill past the bottom of the screen.
export function menuPlacement({
  buttonTop,
  buttonBottom,
  menuHeight,
  viewportTop,
  viewportBottom,
}: MenuPlacementInput): MenuPlacement {
  const spaceBelow = Math.max(0, viewportBottom - buttonBottom - MENU_GAP)
  const spaceAbove = Math.max(0, buttonTop - viewportTop - MENU_GAP)
  const dropUp = spaceBelow < menuHeight && spaceAbove > spaceBelow
  const available = dropUp ? spaceAbove : spaceBelow

  return {
    dropUp,
    maxHeight: Math.max(MIN_MENU_HEIGHT, available),
  }
}
