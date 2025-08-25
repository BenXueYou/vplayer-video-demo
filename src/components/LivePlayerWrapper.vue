<!-- eslint-disable vue/prop-name-casing -->
<script lang="ts" setup>
import { onMounted, ref, watch, onUnmounted } from 'vue'
import LivePlayer from '@liveqing/liveplayer-v3'

const props = defineProps({
  // 视频相关属性
  'videoUrl': { type: String, default: '' }, // 视频流地址
  'videoTitle': { type: String, default: '' }, // 视频右上角显示的标题
  'poster': { type: String, default: '' }, // 视频封面图片
  'alt': { type: String, default: '无信号' }, // 无视频时的替代文字

  // 播放控制属性
  'autoplay': { type: Boolean, default: true }, // 自动播放
  'controls': { type: Boolean, default: true }, // 显示控制栏
  'loop': { type: Boolean, default: false }, // 循环播放
  'live': { type: Boolean, default: true }, // 是否为直播流(隐藏进度条)
  'muted': { type: Boolean, default: true }, // 静音

  // 显示设置
  'aspect': { type: String, default: '16:9' }, // 宽高比(fullscreen为全屏)
  'fluent': { type: Boolean, default: true }, // 流畅模式
  'stretch': { type: Boolean, default: false }, // 是否拉伸
  'hideBigPlayButton': { type: Boolean, default: false }, // 隐藏大播放按钮
  'waterMark': { type: String, default: '' }, // 水印文字

  // 超时设置
  'timeout': { type: Number, default: 20 }, // m3u8加载超时(秒)

  // 按钮显示控制
  'showCustomButton': { type: Boolean, default: true }, // 显示自定义按钮
  'hideSnapshotButton': { type: Boolean, default: false }, // 隐藏快照按钮
  'hideFullscreenButton': { type: Boolean, default: false }, // 隐藏全屏按钮

  'hide-fluent-button': { type: Boolean, default: false }, // 隐藏流畅按钮
  'hide-stretch-button': { type: Boolean, default: false }, // 隐藏拉伸按钮

  // HLS相关设置
  'resolution': { type: String, default: '' }, // 清晰度配置(yh,fhd,hd,sd)
  'resolutiondefault': { type: String, default: 'hd' }, // 默认清晰度
  'playback-rates': { type: Array, default: () => [0.5, 1, 2, 3] }, // 倍速列表
  'playback-rate': { type: Number, default: 1 }, // 默认倍速

  // FLV相关设置
  'hasaudio': { type: Boolean, default: undefined }, // 是否有音频(自动判断)
  'hasvideo': { type: Boolean, default: undefined }, // 是否有视频(自动判断)

  // 其他功能
  'customButtons': { type: String, default: '' }, // 自定义工具栏按钮
  'autofocus': { type: Boolean, default: false }, // 自动获取焦点
  'dblclick-fullscreen': { type: Boolean, default: true }, // 双击全屏
  'language': { type: String, default: '' }, // 语言(zh-CN/en)
  'digital-zoom': { type: Boolean, default: false }, // 电子放大
})

const emit = defineEmits([
  'message', // m3u8加载失败 { type: '', message: ''}
  'error', // 播放器出错 Error Object
  'ended', // 播放结束
  'timeupdate', // 进度更新 当前时间
  'pause', // 暂停 当前时间
  'play', // 播放 当前时间
  'fullscreen', // 全屏状态改变 true/false
  'snapOutside', // 外部快照 base64数据
  'snapInside', // 内部快照 base64数据
  'customButtons', // 自定义按钮点击 按钮名称
  'canplay', // 可播放 时长(秒)
  'volumechange', // 音量改变 音量(0-1)和静音状态
  'ready', // 播放器就绪
  'recordingStart', // 录制开始
  'recordingStop', // 录制停止
  'recordingError', // 录制错误
])

const playerRef = ref<InstanceType<typeof LivePlayer> | null>(null)

// 录制相关状态
const isRecording = ref(false)
const mediaRecorder = ref<MediaRecorder | null>(null)
const recordedChunks = ref<Blob[]>([])
const recordingStartTime = ref(0)
const recordingTimer = ref<number | null>(null)
const recordingTime = ref('00:00')
const MAX_RECORDING_TIME = 5 * 60 * 1000 // 5分钟
let currentMimeType = 'video/webm'

// 录制相关方法
const startRecording = async () => {
  try {
    // 检查播放器状态
    if (!playerRef.value) {
      emit('recordingError', '播放器未初始化')
      return
    }

    // 获取视频元素
    const videoElement = document.querySelector('.live-player-wrapper video') as HTMLVideoElement
    if (!videoElement || videoElement.paused) {
      emit('recordingError', '请先播放视频再开始录制')
      return
    }

    // 获取视频流
    const stream = await getVideoStream(videoElement)
    if (!stream) {
      emit('recordingError', '无法获取视频流')
      return
    }

    // 创建录制器
    const recorder = createMediaRecorder(stream)
    if (!recorder) {
      emit('recordingError', '录制器创建失败')
      return
    }

    // 开始录制
    startMediaRecording(recorder)

    // 设置自动结束
    setTimeout(() => {
      if (isRecording.value) {
        stopRecording()
        emit('recordingError', '录制时间已达5分钟，自动结束录制')
      }
    }, MAX_RECORDING_TIME)

    emit('recordingStart')

  } catch (error: any) {
    emit('recordingError', '开始录制失败：' + (error?.message || '未知错误'))
  }
}

// 获取视频流
const getVideoStream = async (videoElement: HTMLVideoElement): Promise<MediaStream | null> => {
  try {
    // 优先使用 Canvas 方法
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    if (ctx) {
      canvas.width = videoElement.videoWidth || videoElement.clientWidth
      canvas.height = videoElement.videoHeight || videoElement.clientHeight

      const stream = canvas.captureStream(30)

      // 启动绘制循环
      let animationId: number | null = null
      const drawFrame = () => {
        if (!videoElement.paused) {
          ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height)
        }
        animationId = requestAnimationFrame(drawFrame)
      }
      drawFrame()
      ;(window as any).currentAnimationId = animationId

      return stream
    }
  } catch (error) {
    console.log('Canvas 方法失败，尝试其他方法')
  }

  // 备选方案：直接使用视频元素
  if ((videoElement as any).captureStream) {
    return (videoElement as any).captureStream()
  }

  // 最后备选：屏幕录制
  try {
    return await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: false
    })
  } catch (error) {
    return null
  }
}

// 创建录制器
const createMediaRecorder = (stream: MediaStream): MediaRecorder | null => {
  // 选择支持的格式
  const formats = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']
  currentMimeType = formats.find(format => MediaRecorder.isTypeSupported(format)) || 'video/webm'

  try {
    const options: MediaRecorderOptions = { mimeType: currentMimeType }
    if (currentMimeType.includes('webm')) {
      options.videoBitsPerSecond = 5000000 // 5Mbps
    }

    return new MediaRecorder(stream, options)
  } catch (error) {
    return null
  }
}

// 开始媒体录制
const startMediaRecording = (recorder: MediaRecorder) => {
  recordedChunks.value = []

  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      recordedChunks.value.push(event.data)
    }
  }

  recorder.onstop = () => {
    saveRecording()
  }

  mediaRecorder.value = recorder
  recorder.start(1000) // 每秒收集一次数据

  isRecording.value = true
  recordingStartTime.value = Date.now()

  startRecordingTimer()
}

const stopRecording = () => {
  // 停止 Canvas 动画
  if ((window as any).currentAnimationId) {
    cancelAnimationFrame((window as any).currentAnimationId)
    ;(window as any).currentAnimationId = null
  }

  if (mediaRecorder.value && isRecording.value) {
    try {
      mediaRecorder.value.stop()
      isRecording.value = false
      stopRecordingTimer()
      emit('recordingStop')
    } catch (error) {
      emit('recordingError', '停止录制时出错')
    }
  } else {
    emit('recordingError', '录制器未初始化')
  }
}

const saveRecording = () => {
  if (recordedChunks.value.length === 0) {
    emit('recordingError', '录制失败：没有录制数据')
    return
  }

  try {
    const blob = new Blob(recordedChunks.value, { type: currentMimeType })
    const url = URL.createObjectURL(blob)

    // 生成文件名
    const startTime = new Date(recordingStartTime.value)
    const timeStr = startTime.getFullYear().toString() +
      (startTime.getMonth() + 1).toString().padStart(2, '0') +
      startTime.getDate().toString().padStart(2, '0') +
      startTime.getHours().toString().padStart(2, '0') +
      startTime.getMinutes().toString().padStart(2, '0') +
      startTime.getSeconds().toString().padStart(2, '0')

    const fileName = `${props.videoTitle || 'video'}_${timeStr}.mp4`

    // 下载文件
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.click()

    // 清理
    URL.revokeObjectURL(url)
    recordedChunks.value = []

  } catch (error: any) {
    emit('recordingError', '保存录制文件失败：' + (error?.message || '未知错误'))
  }
}

const startRecordingTimer = () => {
  recordingTimer.value = window.setInterval(() => {
    if (isRecording.value) {
      const elapsed = Date.now() - recordingStartTime.value
      const minutes = Math.floor(elapsed / 60000)
      const seconds = Math.floor((elapsed % 60000) / 1000)
      recordingTime.value = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }
  }, 1000)
}

const stopRecordingTimer = () => {
  if (recordingTimer.value) {
    clearInterval(recordingTimer.value)
    recordingTimer.value = null
  }
  recordingTime.value = '00:00'
}

const toggleRecording = () => {
  if (isRecording.value) {
    stopRecording()
  } else {
    startRecording()
  }
}

// 处理自定义按钮点击
const handleCustomButtonClick = (buttonName: string) => {
  if (buttonName === '录制') {
    
    toggleRecording()
  }
  emit('customButtons', buttonName)
}

// 暴露所有播放器方法给父组件
defineExpose({
  // 播放控制
  play: () => playerRef.value?.play(),
  pause: () => playerRef.value?.pause(),
  togglePlay: () => {
    if (playerRef.value?.paused())
      playerRef.value.play()
    else
      playerRef.value?.pause()
  },

  // 播放状态
  paused: () => playerRef.value?.paused(),

  // 播放进度
  getCurrentTime: () => playerRef.value?.getCurrentTime(),
  setCurrentTime: (time: number) => playerRef.value?.setCurrentTime(time),

  // 截图功能
  snap: () => playerRef.value?.snap(),

  // 音量控制
  getMuted: () => playerRef.value?.getMuted(),
  setMuted: (muted: boolean) => playerRef.value?.setMuted(muted),
  toggleMute: () => {
    if (playerRef.value)
      playerRef.value.setMuted(!playerRef.value.getMuted())
  },
  getVolume: () => playerRef.value?.getVolume(),
  setVolume: (volume: number) => {
    if (playerRef.value && volume >= 0 && volume <= 1)
      playerRef.value.setVolume(volume)
  },

  // 全屏控制
  isFullscreen: () => playerRef.value?.isFullscreen(),
  requestFullscreen: () => playerRef.value?.requestFullscreen(),
  exitFullscreen: () => playerRef.value?.exitFullscreen(),
  toggleFullscreen: () => playerRef.value?.toggleFullscreen(),

  // 其他功能
  getDuration: () => playerRef.value?.getDuration(),

  // 获取播放器实例
  getPlayer: () => playerRef.value,

  // 录制功能
  startRecording,
  stopRecording,
  toggleRecording,
  isRecording: () => isRecording.value,
  getRecordingTime: () => recordingTime.value,
})

// 监听视频源变化
watch(() => props.videoUrl, (newUrl) => {
  if (playerRef.value && newUrl)
    playerRef.value.videoUrl = newUrl
})

// 监听音量变化
watch(() => props.muted, (muted) => {
  if (playerRef.value)
    playerRef.value.setMuted(muted)
})

onMounted(() => {
  // 播放器就绪事件
  if (playerRef.value)
    emit('ready', playerRef.value)
})
</script>

<template>
  <div class="live-player-wrapper" :style="{ aspectRatio: aspect === 'fullscreen' ? 'unset' : aspect }">
    <LivePlayer
      ref="playerRef"
      :video-url="props.videoUrl"
      :video-title="props.videoTitle"
      :poster="props.poster"
      :alt="props.alt"
      :autoplay="props.autoplay"
      :controls="props.controls"
      :loop="props.loop"
      :live="props.live"
      :muted="props.muted"
      :fluent="props.fluent"
      :stretch="props.stretch"
      :timeout="props.timeout"
      :show-custom-button="props.showCustomButton"
      :hide-big-play-button="props.hideBigPlayButton"
      :hide-snapshot-button="props.hideSnapshotButton"
      :hide-fullscreen-button="props.hideFullscreenButton"
      :hide-fluent-button="props['hide-fluent-button']"
      :hide-stretch-button="props['hide-stretch-button']"
      :resolution="props.resolution"
      :resolutiondefault="props.resolutiondefault"
      :playback-rates="props['playback-rates']"
      :playback-rate="props['playback-rate']"
      :hasaudio="props.hasaudio"
      :hasvideo="props.hasvideo"
      :custom-buttons="props.customButtons"
      :autofocus="props.autofocus"
      :dblclick-fullscreen="props['dblclick-fullscreen']"
      :language="props.language"
      :water-mark="props.waterMark"
      :digital-zoom="props['digital-zoom']"

      @message="emit('message', $event)"
      @error="emit('error', $event)"
      @ended="emit('ended')"
      @timeupdate="emit('timeupdate', $event)"
      @pause="emit('pause', $event)"
      @play="emit('play', $event)"
      @fullscreen="emit('fullscreen', $event)"
      @snapOutside="emit('snapOutside', $event)"
      @snapInside="emit('snapInside', $event)"
      @customButtons="handleCustomButtonClick"
      @canplay="emit('canplay', $event)"
      @volumechange="emit('volumechange', $event)"
    >
      <template #customButtons>
        <button v-for="button in props.customButtons" :key="button" @click="handleCustomButtonClick(button)">{{ button }}</button>
      </template>
    </LivePlayer>

    <!-- 录制状态显示 -->
    <div v-if="isRecording" class="recording-overlay">
      <div class="recording-indicator">
        <div class="recording-dot"></div>
        <span>录制中</span>
        <span class="recording-time">{{ recordingTime }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.live-player-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #000;
}

.live-player-wrapper :deep(.video-js) {
  width: 100%;
  height: 100%;
}

.recording-overlay {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 1000;
}

.recording-indicator {
  background: rgba(255, 0, 0, 0.8);
  color: white;
  padding: 8px 12px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: bold;
}

.recording-dot {
  width: 8px;
  height: 8px;
  background: white;
  border-radius: 50%;
  animation: blink 1s infinite;
}

@keyframes blink {
  0%, 50% {
    opacity: 1;
  }
  51%, 100% {
    opacity: 0;
  }
}

.recording-time {
  font-family: monospace;
  font-size: 16px;
}
</style>
