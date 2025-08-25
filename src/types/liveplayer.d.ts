declare module '@liveqing/liveplayer-v3' {
  interface LivePlayerProps {
    videoUrl?: string
    videoTitle?: string
    poster?: string
    alt?: string
    autoplay?: boolean
    controls?: boolean
    loop?: boolean
    live?: boolean
    muted?: boolean
    fluent?: boolean
    stretch?: boolean
    timeout?: number
    'show-custom-button'?: boolean
    'hide-big-play-button'?: boolean
    'hide-snapshot-button'?: boolean
    'hide-fullscreen-button'?: boolean
    'hide-fluent-button'?: boolean
    'hide-stretch-button'?: boolean
    resolution?: string
    resolutiondefault?: string
    'playback-rates'?: number[]
    'playback-rate'?: number
    hasaudio?: boolean
    hasvideo?: boolean
    'custom-buttons'?: string
    autofocus?: boolean
    'dblclick-fullscreen'?: boolean
    language?: string
    'water-mark'?: string
    'digital-zoom'?: boolean
  }

  interface LivePlayerEvents {
    message: (event: any) => void
    error: (error: any) => void
    ended: () => void
    timeupdate: (time: number) => void
    pause: (time: number) => void
    play: (time: number) => void
    fullscreen: (isFullscreen: boolean) => void
    snapOutside: (data: string) => void
    snapInside: (data: string) => void
    customButtons: (buttonName: string) => void
    canplay: (duration: number) => void
    volumechange: (data: { volume: number; muted: boolean }) => void
    ready: (player: any) => void
  }

  interface LivePlayerInstance {
    play(): void
    pause(): void
    paused(): boolean
    getCurrentTime(): number
    setCurrentTime(time: number): void
    snap(): void
    getMuted(): boolean
    setMuted(muted: boolean): void
    getVolume(): number
    setVolume(volume: number): void
    isFullscreen(): boolean
    requestFullscreen(): void
    exitFullscreen(): void
    toggleFullscreen(): void
    getDuration(): number
    videoUrl: string
  }

  const LivePlayer: {
    new (props?: LivePlayerProps): LivePlayerInstance
  }

  export default LivePlayer
}