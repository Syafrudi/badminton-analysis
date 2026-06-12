export function getPopupStyle(anchorX: number, anchorY: number): React.CSSProperties {
  const showBelow = anchorY < 40
  const alignRight = anchorX > 65
  const alignLeft = anchorX < 35

  let translateX = '-50%'
  if (alignRight) translateX = '-85%'
  if (alignLeft) translateX = '-15%'

  return {
    left: `${anchorX}%`,
    top: `${anchorY}%`,
    transform: showBelow
      ? `translate(${translateX}, 16px)`
      : `translate(${translateX}, calc(-100% - 16px))`,
  }
}
