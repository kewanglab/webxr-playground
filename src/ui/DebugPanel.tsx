import { Leva } from 'leva'
import { usePlaygroundStore } from '../app/store'
import { getPlaygroundPreset, levaThemeFromShell } from '../config/playgroundTheme'

export function DebugPanel() {
  const themePresetId = usePlaygroundStore((s) => s.themePresetId)
  const shell = getPlaygroundPreset(themePresetId).shell
  const theme = levaThemeFromShell(shell)
  if (themePresetId === 'tidal-archive') {
    // Leva uses white type on its buttons and primary text on its folder rows.
    theme.colors.highlight3 = shell.text.primary
    theme.colors.accent2 = '#146868'
  }

  return (
    <div
      style={{
        flex: '0 1 auto',
        minHeight: 0,
        // Leva disables its own scroll container when `fill` is set (see
        // StyledWrapper compoundVariants in leva's source), so we scroll
        // here instead and let flex shrink bound our height to the rail.
        overflowY: 'auto',
        overflowX: 'hidden',
        width: '100%',
        pointerEvents: 'auto',
      }}
    >
      <Leva
        fill
        collapsed={false}
        theme={theme}
      />
    </div>
  )
}
