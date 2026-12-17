import { useEffect } from 'react'
import useStore from '../../../../store/useStore'
import useNowPlayingEngine from '../../../../hooks/useNowPlayingEngine'
import { useSubscription } from '../../../../utils/Websocket/WebSocketProvider'
import GradientPicker from './GradientPicker'

const GradientPickerWrapper = ({
  pickerBgColor,
  title,
  index,
  virtId,
  isGradient = false,
  wrapperStyle
}: any) => {
  const updateEffect = useStore((state) => state.updateEffect)
  const getVirtual = useStore((state) => state.getVirtual)
  const virtuals = useStore((state) => state.virtuals)
  const colors = useStore((state) => state.colors)
  const getColors = useStore((state) => state.getColors)
  const addColor = useStore((state) => state.addColor)
  const showHex = useStore((state) => state.uiPersist.showHex)

  const getV = () => {
    for (const prop in virtuals) {
      if (virtuals[prop].id === virtId) {
        return virtuals[prop]
      }
    }
  }

  const virtual = getV()
  const source = virtual?.effect?.config?.gradient_source
  const supportsAlbum =
    title === 'gradient' && (source === 'auto' || source === 'manual' || source === 'album')
  useNowPlayingEngine(supportsAlbum)
  useSubscription('now_playing_gradient_changed', ({ gradient }) => {
    // Global automation writes the effect config without emitting effect_set.
    if (supportsAlbum && source === 'auto' && gradient) getVirtual(virtId)
  })
  const playing = useStore((state) => state.nowPlayingState)
  const settings = playing?.config.gradient
  const followsGlobal =
    source === 'auto' &&
    !!settings?.enabled &&
    (!settings.virtual_ids.length || settings.virtual_ids.includes(virtId))
  const setGradientSource = (gradientSource: 'auto' | 'manual' | 'album') => {
    if (!virtual?.effect?.type) return
    updateEffect(virtual.id, virtual.effect.type, { gradient_source: gradientSource }, false)
  }
  const album = supportsAlbum
    ? {
        enabled: source === 'album',
        followsGlobal,
        gradient: settings ? playing?.artwork?.gradients?.[settings.variant]?.gradient : undefined,
        toggle: (enabled: boolean) => setGradientSource(enabled ? 'album' : 'manual'),
        useGlobal: source !== 'auto' ? () => setGradientSource('auto') : undefined
      }
    : undefined

  const sendColorToVirtuals = (e: any) => {
    if (virtual && virtual.effect && virtual.effect.type) {
      // No need to refetch - WebSocket event will update state
      updateEffect(virtual.id, virtual.effect.type, { [title]: e }, false)
    }
  }

  const handleAddGradient = (name: string, color: string) => {
    // No need to call getColors() - backend sends colors_updated event which triggers refresh
    addColor({ [name]: color })
  }

  // colors_updated is now handled centrally in WebSocketProvider

  useEffect(() => {
    // Only fetch colors if not already loaded
    if (!colors || Object.keys(colors).length === 0) {
      getColors()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <GradientPicker
      pickerBgColor={pickerBgColor}
      title={title}
      index={index}
      isGradient={isGradient}
      album={album}
      wrapperStyle={wrapperStyle}
      colors={colors}
      handleAddGradient={handleAddGradient}
      sendColorToVirtuals={sendColorToVirtuals}
      showHex={showHex}
    />
  )
}
export default GradientPickerWrapper
