<!-- eslint-disable vue/prop-name-casing -->
<script lang="ts" setup>
import { onMounted, ref, watch, onUnmounted, computed } from "vue";
import LivePlayer from "@liveqing/liveplayer-v3";

const props = defineProps({
  // 视频相关属性
  videoUrl: { type: String, default: "" }, // 视频流地址
  videoTitle: { type: String, default: "" }, // 视频右上角显示的标题
  poster: { type: String, default: "" }, // 视频封面图片
  alt: { type: String, default: "无信号" }, // 无视频时的替代文字

  // 播放控制属性
  autoplay: { type: Boolean, default: true }, // 自动播放
  controls: { type: Boolean, default: true }, // 显示控制栏
  loop: { type: Boolean, default: false }, // 循环播放
  live: { type: Boolean, default: true }, // 是否为直播流(隐藏进度条)
  muted: { type: Boolean, default: true }, // 静音

  // 显示设置
  aspect: { type: String, default: "16:9" }, // 宽高比(fullscreen为全屏)
  fluent: { type: Boolean, default: true }, // 流畅模式
  stretch: { type: Boolean, default: false }, // 是否拉伸
  hideBigPlayButton: { type: Boolean, default: false }, // 隐藏大播放按钮
  waterMark: { type: String, default: "" }, // 水印文字

  // 超时设置
  timeout: { type: Number, default: 20 }, // m3u8加载超时(秒)

  // 按钮显示控制
  showCustomButton: { type: Boolean, default: true }, // 显示自定义按钮
  hideSnapshotButton: { type: Boolean, default: false }, // 隐藏快照按钮
  hideFullscreenButton: { type: Boolean, default: false }, // 隐藏全屏按钮

  hideFluent: { type: Boolean, default: false }, // 隐藏流畅按钮
  hideStretch: { type: Boolean, default: true }, // 隐藏拉伸按钮

  // HLS相关设置
  resolution: { type: String, default: "" }, // 清晰度配置(yh,fhd,hd,sd)
  resolutiondefault: { type: String, default: "hd" }, // 默认清晰度
  playbackRates: { type: Array, default: () => [0.5, 1, 2, 3] }, // 倍速列表
  playbackRate: { type: Number, default: 1 }, // 默认倍速

  // FLV相关设置
  hasaudio: { type: Boolean, default: undefined }, // 是否有音频(自动判断)
  hasvideo: { type: Boolean, default: undefined }, // 是否有视频(自动判断)

  // 其他功能
  customButtons: { type: String, default: "录制:vjs-icon-record,开关:vjs-icon-switch" }, // 自定义工具栏按钮
  autofocus: { type: Boolean, default: false }, // 自动获取焦点
  dblclickFullscreen: { type: Boolean, default: true }, // 双击全屏
  language: { type: String, default: "" }, // 语言(zh-CN/en)
  digitalZoom: { type: Boolean, default: false }, // 电子放大
});

const emit = defineEmits([
  "message", // m3u8加载失败 { type: '', message: ''}
  "error", // 播放器出错 Error Object
  "ended", // 播放结束
  "timeupdate", // 进度更新 当前时间
  "pause", // 暂停 当前时间
  "play", // 播放 当前时间
  "fullscreen", // 全屏状态改变 true/false
  "snapOutside", // 外部快照 base64数据
  "snapInside", // 内部快照 base64数据
  "customButtons", // 自定义按钮点击 按钮名称
  "canplay", // 可播放 时长(秒)
  "volumechange", // 音量改变 音量(0-1)和静音状态
  "ready", // 播放器就绪
  "recordingStart", // 录制开始
  "recordingStop", // 录制停止
  "recordingError", // 录制错误
]);

const playerRef = ref<InstanceType<typeof LivePlayer> | null>(null);

// 播放开关状态
const isPlaying = ref(true);

// 动态视频URL
const dynamicVideoUrl = computed(() => {
  // 如果正在录制且需要阻止视频源切换，返回当前视频源
  if (isRecording.value && shouldBlockVideoSourceChange.value) {
    return props.videoUrl;
  }
  return props.videoUrl;
});

// 动态按钮配置
const dynamicCustomButtons = computed(() => {
  const switchText = isPlaying.value ? "开关" : "恢复";
  const buttons = `录制:vjs-icon-record,${switchText}:vjs-icon-switch`;
  console.log('动态按钮配置:', buttons, '播放状态:', isPlaying.value);
  return buttons;
});

// 录制相关状态
const isRecording = ref(false);
const mediaRecorder = ref<MediaRecorder | null>(null);
const recordedChunks = ref<Blob[]>([]);
const recordingStartTime = ref(0);
const recordingTimer = ref<number | null>(null);
const recordingTime = ref("00:00");
const MAX_RECORDING_TIME = 5 * 60 * 1000; // 5分钟
let currentMimeType = "video/webm";

// 录制保护相关
const beforeUnloadHandler = ref<((event: BeforeUnloadEvent) => void) | null>(null);
const shouldBlockVideoSourceChange = ref(false);
const currentVideoSource = ref("");

// 自定义弹窗相关
const showConfirmDialog = ref(false);
const confirmMessage = ref("");
const confirmCallback = ref<((confirmed: boolean) => void) | null>(null);

// 显示确认弹窗
const showConfirm = (message: string): Promise<boolean> => {
  return new Promise((resolve) => {
    confirmMessage.value = message;
    confirmCallback.value = (confirmed: boolean) => {
      showConfirmDialog.value = false;
      confirmCallback.value = null;
      // 恢复页面滚动
      document.body.style.overflow = '';
      resolve(confirmed);
    };
    showConfirmDialog.value = true;
    
    // 禁用页面滚动
    document.body.style.overflow = 'hidden';
    
    // 添加键盘事件监听
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleConfirmResult(false);
        document.removeEventListener('keydown', handleKeydown);
      } else if (event.key === 'Enter') {
        // Enter键默认确认
        handleConfirmResult(true);
        document.removeEventListener('keydown', handleKeydown);
      }
    };
    document.addEventListener('keydown', handleKeydown);
    
    // 延迟聚焦到取消按钮
    setTimeout(() => {
      const cancelBtn = document.querySelector('.confirm-btn-cancel') as HTMLButtonElement;
      if (cancelBtn) {
        cancelBtn.focus();
      }
    }, 100);
  });
};

// 处理确认弹窗结果
const handleConfirmResult = (confirmed: boolean) => {
  if (confirmCallback.value) {
    confirmCallback.value(confirmed);
  }
};

// 处理点击遮罩层
const handleOverlayClick = (event: Event) => {
  if (event.target === event.currentTarget) {
    handleConfirmResult(false);
  }
};

// 检查录制状态并提示用户
const checkRecordingBeforeAction = async (action: string): Promise<boolean> => {
  if (isRecording.value) {
    const confirmed = await showConfirm(`视频录制中，${action}。请确认是否结束录制并保存？`);
    if (confirmed) {
      stopRecording();
      return true;
    } else {
      // 用户选择继续录制，阻止操作
      shouldBlockVideoSourceChange.value = true;
      // 延迟重置状态，避免重复提示
      setTimeout(() => {
        shouldBlockVideoSourceChange.value = false;
      }, 1000);
      return false;
    }
  }
  return true;
};

// 检查视频源变化并处理录制保护
const handleVideoSourceChange = async (newUrl: string, oldUrl: string | undefined): Promise<boolean> => {
  if (isRecording.value && oldUrl && newUrl !== oldUrl) {
    const confirmed = await showConfirm("视频录制中，检测到视频源即将切换。请确认是否结束录制并保存？");
    if (confirmed) {
      stopRecording();
      currentVideoSource.value = newUrl;
      return true;
    } else {
      // 用户选择继续录制，阻止视频源切换
      shouldBlockVideoSourceChange.value = true;
      setTimeout(() => {
        shouldBlockVideoSourceChange.value = false;
      }, 1000);
      return false;
    }
  } else if (!isRecording.value) {
    // 不在录制状态时，正常更新视频源
    currentVideoSource.value = newUrl;
  }
  return true;
};

// 添加录制保护
const addRecordingProtection = () => {
  // 页面切换保护
  beforeUnloadHandler.value = (event: BeforeUnloadEvent) => {
    if (isRecording.value) {
      const message = "视频录制中，请确认是否结束录制并保存？";
      event.preventDefault();
      event.returnValue = message;
      return message;
    }
  };
  
  window.addEventListener('beforeunload', beforeUnloadHandler.value);
};

// 移除录制保护
const removeRecordingProtection = () => {
  if (beforeUnloadHandler.value) {
    window.removeEventListener('beforeunload', beforeUnloadHandler.value);
    beforeUnloadHandler.value = null;
  }
};

// 录制相关方法
const startRecording = async () => {
  try {
    // 检查播放器状态
    if (!playerRef.value) {
      emit("recordingError", "播放器未初始化");
      return;
    }

    // 获取视频元素
    const videoElement = document.querySelector(
      ".live-player-wrapper video"
    ) as HTMLVideoElement;
    if (!videoElement || videoElement.paused) {
      emit("recordingError", "请先播放视频再开始录制");
      return;
    }

    // 获取视频流
    const stream = await getVideoStream(videoElement);
    if (!stream) {
      emit("recordingError", "无法获取视频流");
      return;
    }

    // 创建录制器
    const recorder = createMediaRecorder(stream);
    if (!recorder) {
      emit("recordingError", "录制器创建失败");
      return;
    }

    // 开始录制
    startMediaRecording(recorder);

    // 设置自动结束
    setTimeout(() => {
      if (isRecording.value) {
        stopRecording();
        emit("recordingError", "录制时间已达5分钟，自动结束录制");
      }
    }, MAX_RECORDING_TIME);

    // 添加录制保护
    addRecordingProtection();

    emit("recordingStart");
  } catch (error: any) {
    emit("recordingError", "开始录制失败：" + (error?.message || "未知错误"));
  }
};

// 获取视频流
const getVideoStream = async (
  videoElement: HTMLVideoElement
): Promise<MediaStream | null> => {
  try {
    // 优先使用 Canvas 方法
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (ctx) {
      canvas.width = videoElement.videoWidth || videoElement.clientWidth;
      canvas.height = videoElement.videoHeight || videoElement.clientHeight;

      const stream = canvas.captureStream(30);

      // 启动绘制循环
      let animationId: number | null = null;
      const drawFrame = () => {
        if (!videoElement.paused) {
          ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
        }
        animationId = requestAnimationFrame(drawFrame);
      };
      drawFrame();
      (window as any).currentAnimationId = animationId;

      return stream;
    }
  } catch (error) {
    console.log("Canvas 方法失败，尝试其他方法");
  }

  // 备选方案：直接使用视频元素
  if ((videoElement as any).captureStream) {
    return (videoElement as any).captureStream();
  }

  // 最后备选：屏幕录制
  try {
    return await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: false,
    });
  } catch (error) {
    return null;
  }
};

// 创建录制器
const createMediaRecorder = (stream: MediaStream): MediaRecorder | null => {
  // 选择支持的格式
  const formats = [
    "video/mp4",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];
  currentMimeType =
    formats.find((format) => MediaRecorder.isTypeSupported(format)) ||
    "video/webm";

  try {
    const options: MediaRecorderOptions = { mimeType: currentMimeType };
    if (currentMimeType.includes("webm")) {
      options.videoBitsPerSecond = 5000000; // 5Mbps
    }

    return new MediaRecorder(stream, options);
  } catch (error) {
    return null;
  }
};

// 开始媒体录制
const startMediaRecording = (recorder: MediaRecorder) => {
  recordedChunks.value = [];

  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      recordedChunks.value.push(event.data);
    }
  };

  recorder.onstop = () => {
    saveRecording();
  };

  mediaRecorder.value = recorder;
  recorder.start(1000); // 每秒收集一次数据

  isRecording.value = true;
  recordingStartTime.value = Date.now();

  startRecordingTimer();
};

const stopRecording = () => {
  // 停止 Canvas 动画
  if ((window as any).currentAnimationId) {
    cancelAnimationFrame((window as any).currentAnimationId);
    (window as any).currentAnimationId = null;
  }

  if (mediaRecorder.value && isRecording.value) {
    try {
      mediaRecorder.value.stop();
      isRecording.value = false;
      stopRecordingTimer();
      
      // 移除录制保护
      removeRecordingProtection();
      
      emit("recordingStop");
    } catch (error) {
      emit("recordingError", "停止录制时出错");
    }
  } else {
    emit("recordingError", "录制器未初始化");
  }
};

const saveRecording = () => {
  if (recordedChunks.value.length === 0) {
    emit("recordingError", "录制失败：没有录制数据");
    return;
  }

  try {
    const blob = new Blob(recordedChunks.value, { type: currentMimeType });
    const url = URL.createObjectURL(blob);

    // 生成文件名
    const startTime = new Date(recordingStartTime.value);
    const timeStr =
      startTime.getFullYear().toString() +
      (startTime.getMonth() + 1).toString().padStart(2, "0") +
      startTime.getDate().toString().padStart(2, "0") +
      startTime.getHours().toString().padStart(2, "0") +
      startTime.getMinutes().toString().padStart(2, "0") +
      startTime.getSeconds().toString().padStart(2, "0");

    const fileName = `${props.videoTitle || "video"}_${timeStr}.mp4`;

    // 下载文件
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();

    // 清理
    URL.revokeObjectURL(url);
    recordedChunks.value = [];
  } catch (error: any) {
    emit(
      "recordingError",
      "保存录制文件失败：" + (error?.message || "未知错误")
    );
  }
};

const startRecordingTimer = () => {
  recordingTimer.value = window.setInterval(() => {
    if (isRecording.value) {
      const elapsed = Date.now() - recordingStartTime.value;
      const minutes = Math.floor(elapsed / 60000);
      const seconds = Math.floor((elapsed % 60000) / 1000);
      recordingTime.value = `${minutes.toString().padStart(2, "0")}:${seconds
        .toString()
        .padStart(2, "0")}`;
    }
  }, 1000);
};

const stopRecordingTimer = () => {
  if (recordingTimer.value) {
    clearInterval(recordingTimer.value);
    recordingTimer.value = null;
  }
  recordingTime.value = "00:00";
};

const toggleRecording = () => {
  if (isRecording.value) {
    stopRecording();
  } else {
    startRecording();
  }
};

// 处理自定义按钮点击
const handleCustomButtonClick = async (buttonName: string) => {
  console.log('按钮点击:', buttonName, '当前播放状态:', isPlaying.value);
  if (buttonName === "录制") {
    toggleRecording();
  }
  if (buttonName === "开关" || buttonName === "恢复") {
    console.log('执行播放开关切换');
    await togglePlayback();
  }
  emit("customButtons", buttonName);
};

// 播放开关功能
const togglePlayback = async () => {
  console.log('切换播放状态，当前状态:', isPlaying.value);
  if (isPlaying.value) {
    // 停止播放前检查录制状态
    if (!(await checkRecordingBeforeAction("即将关闭视频播放"))) {
      console.log('用户取消关闭播放');
      return;
    }
    
    // 停止播放
    if (playerRef.value) {
      playerRef.value.pause();
      console.log('已停止播放');
    }
    isPlaying.value = false;
    console.log('设置播放状态为 false');
  } else {
    // 恢复播放
    if (playerRef.value) {
      playerRef.value.play();
      console.log('已恢复播放');
    }
    isPlaying.value = true;
    console.log('设置播放状态为 true');
  }
  console.log('切换后播放状态:', isPlaying.value);
};

// 处理播放器暂停事件
const handlePause = (time: number) => {
  console.log('播放器暂停事件:', time);
  emit('pause', time);
};

// 处理播放器播放事件
const handlePlay = (time: number) => {
  console.log('播放器播放事件:', time);
  emit('play', time);
};

// 强制停止录制（用于紧急情况）
const forceStopRecording = () => {
  console.log('强制停止录制');
  if (isRecording.value) {
    stopRecording();
    emit("recordingError", "录制已被强制停止");
  }
};

// 录制错误恢复
const recoverFromRecordingError = () => {
  if (isRecording.value) {
    console.log('尝试从录制错误中恢复...');
    stopRecording();
    // 清理状态
    isRecording.value = false;
    removeRecordingProtection();
    emit("recordingError", "录制已停止，请重新开始录制");
  }
};

// 暴露所有播放器方法给父组件
defineExpose({
  // 播放控制
  play: () => playerRef.value?.play(),
  pause: () => playerRef.value?.pause(),
  togglePlay: () => {
    if (playerRef.value?.paused()) playerRef.value.play();
    else playerRef.value?.pause();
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
    if (playerRef.value) playerRef.value.setMuted(!playerRef.value.getMuted());
  },
  getVolume: () => playerRef.value?.getVolume(),
  setVolume: (volume: number) => {
    if (playerRef.value && volume >= 0 && volume <= 1)
      playerRef.value.setVolume(volume);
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
  forceStopRecording,
  recoverFromRecordingError,

  // 播放开关功能
  togglePlayback,
  isPlaying: () => isPlaying.value,
});

// 监听视频源变化
watch(
  () => props.videoUrl,
  async (newUrl, oldUrl) => {
    console.log('视频源变化:', newUrl, '旧地址:', oldUrl);
    
    // 检查录制状态并提示用户
    if (oldUrl && newUrl !== oldUrl) {
      if (!(await handleVideoSourceChange(newUrl, oldUrl))) {
        console.log('用户取消切换视频源');
        return;
      }
    }
  }
);

// 监听动态视频URL变化
watch(
  dynamicVideoUrl,
  async (newUrl, oldUrl) => {
    console.log('动态视频URL变化:', newUrl, '旧地址:', oldUrl);
    
    // 检查录制状态并提示用户
    if (oldUrl && newUrl !== oldUrl) {
      if (!(await handleVideoSourceChange(newUrl, oldUrl))) {
        console.log('用户取消切换视频源');
        return;
      }
    }
  }
);

// 监听音量变化
watch(
  () => props.muted,
  (muted) => {
    if (playerRef.value) playerRef.value.setMuted(muted);
  }
);

onMounted(() => {
  // 初始化当前视频源
  currentVideoSource.value = props.videoUrl;
  
  // 播放器就绪事件
  if (playerRef.value) emit("ready", playerRef.value);
  
  // 添加全局点击事件监听器，用于调试按钮点击
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    if (target.classList.contains('vjs-icon-switch') || target.closest('.vjs-icon-switch')) {
      console.log('检测到开关按钮点击');
    }
  });

  // 添加录制保护
  addRecordingProtection();
});

onUnmounted(() => {
  // 如果正在录制，停止录制
  if (isRecording.value) {
    stopRecording();
  }
  
  // 移除录制保护
  removeRecordingProtection();
  
  // 恢复页面滚动
  document.body.style.overflow = '';
});
</script>

<template>
  <div
    class="live-player-wrapper"
    :class="{ 'video-hidden': !isPlaying }"
    :style="{ aspectRatio: aspect === 'fullscreen' ? 'unset' : aspect }"
  >
    <LivePlayer
      ref="playerRef"
      :video-url="dynamicVideoUrl"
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
      :hide-fluent-button="props.hideFluent"
      :hide-stretch-button="props.hideStretch"
      :resolution="props.resolution"
      :resolutiondefault="props.resolutiondefault"
      :playback-rates="props.playbackRates"
      :playback-rate="props.playbackRate"
      :hasaudio="props.hasaudio"
      :hasvideo="props.hasvideo"
      :custom-buttons="dynamicCustomButtons"
      :autofocus="props.autofocus"
      :dblclick-fullscreen="props.dblclickFullscreen"
      :language="props.language"
      :water-mark="props.waterMark"
      :digital-zoom="props.digitalZoom"
      @message="emit('message', $event)"
      @error="emit('error', $event)"
      @ended="emit('ended')"
      @timeupdate="emit('timeupdate', $event)"
      @pause="handlePause"
      @play="handlePlay"
      @fullscreen="emit('fullscreen', $event)"
      @snapOutside="emit('snapOutside', $event)"
      @snapInside="emit('snapInside', $event)"
      @customButtons="handleCustomButtonClick"
      @canplay="emit('canplay', $event)"
      @volumechange="emit('volumechange', $event)"
    >
    </LivePlayer>

    <!-- 录制状态显示 -->
    <div v-if="isRecording" class="recording-overlay">
      <div class="recording-indicator">
        <div class="recording-dot"></div>
        <span>录制中</span>
        <span class="recording-time">{{ recordingTime }}</span>
      </div>
     
    </div>

    <!-- 视频隐藏状态提示 -->
    <div v-if="!isPlaying" class="video-hidden-overlay">
      <div class="video-hidden-indicator">
        <span>视频已关闭</span>
        <span>点击"开关"按钮重新播放</span>
      </div>
    </div>

    <!-- 自定义确认弹窗 -->
    <div v-if="showConfirmDialog" class="confirm-dialog-overlay" @click="handleOverlayClick">
      <div class="confirm-dialog">
        <div class="confirm-dialog-header">
          <div class="confirm-dialog-title">
            
            <h3>提示</h3>
          </div>
        </div>
        <div class="confirm-dialog-body">
          <p>{{ confirmMessage }}</p>
        </div>
        <div class="confirm-dialog-footer">
          <button 
            class="confirm-btn confirm-btn-cancel" 
            @click="handleConfirmResult(false)"
          >
            继续录制
          </button>
          <button 
            class="confirm-btn confirm-btn-confirm" 
            @click="handleConfirmResult(true)"
          >
            结束录制
          </button>
        </div>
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
  top: 40px;
  left: 10px;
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
  0%,
  50% {
    opacity: 1;
  }

  51%,
  100% {
    opacity: 0;
  }
}

.recording-time {
  font-family: monospace;
  font-size: 16px;
}



.video-hidden-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 999;
  pointer-events: none;
}

.video-hidden-indicator {
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 20px;
  border-radius: 10px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.video-hidden-indicator span:first-child {
  font-size: 18px;
  font-weight: bold;
}

.video-hidden-indicator span:last-child {
  font-size: 14px;
  opacity: 0.8;
}

:deep(.vjs-icon-record) {
  background-image: url("../assets/img/record.svg");
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  width: 20px !important;
  height: 20px !important;
  display: block;
  margin-left: 16px;
}

:deep(.vjs-icon-switch) {
  background-image: url("../assets/img/switch.svg");
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  width: 20px !important;
  height: 20px !important;
  display: block;
  margin-left: 16px;
}

:deep(.vjs-icon-spinner) {
  background-image: url("../assets/img/camera.svg");
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  width: 20px !important;
  height: 20px !important;
  display: block;
  margin-left: 16px;
}

:deep(.vjs-icon-spinner:before) {
  content: "";
 
}

:deep(.video-wrapper .video-js .video-title) {
  width: 100% !important;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1000;
  max-width: 100% !important;
  height: 30px !important;
  text-align: center;
  line-height: 18px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

:deep(.video-wrapper .video-js:hover .video-title) {
  opacity: 1;
}

.video-hidden :deep(.video-js video) {
  opacity: 0;
  transition: opacity 0.3s ease;
}

.video-hidden :deep(.video-js .vjs-poster) {
  opacity: 0;
  transition: opacity 0.3s ease;
}

.video-hidden :deep(.video-js .vjs-tech) {
  opacity: 0;
  transition: opacity 0.3s ease;
}

/* 在视频隐藏时显示背景色 */
.video-hidden :deep(.video-js) {
  background-color: #2c3e50 !important;
  display: block !important;
  position: relative !important;
  width: 100% !important;
  height: 100% !important;
  pointer-events: auto !important;
}

/* 确保控制栏在视频隐藏时仍然可见且位置正确 */
.video-hidden :deep(.video-js .vjs-control-bar) {
  position: absolute !important;
  bottom: 0 !important;
  left: 0 !important;
  right: 0 !important;
  top: auto !important;
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  opacity: 1 !important;
  visibility: visible !important;
  z-index: 1000 !important;
  pointer-events: auto !important;
  transform: none !important;
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
}

/* 确保所有按钮在隐藏状态下可见 */
.video-hidden :deep(.video-js button) {
  opacity: 1 !important;
  visibility: visible !important;
  pointer-events: auto !important;
}

/* 确保自定义按钮在视频隐藏时仍然可见 */
.video-hidden :deep(.video-js .vjs-custom-button) {
  opacity: 1 !important;
  visibility: visible !important;
}

/* 自定义确认弹窗样式 */
.confirm-dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  backdrop-filter: blur(4px);
}

.confirm-dialog {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  max-width: 400px;
  width: 90%;
  animation: dialogSlideIn 0.3s ease-out;
}

@keyframes dialogSlideIn {
  from {
    opacity: 0;
    transform: scale(0.8) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.confirm-dialog-header {
  padding: 10px 24px 10px ;
  border-bottom: 1px solid #e5e7eb;
}

.confirm-dialog-title {
  display: flex;
  align-items: center;
  gap: 12px;
}



.recording-dot-small {
  width: 8px;
  height: 8px;
  background: white;
  border-radius: 50%;
  animation: blink 1s infinite;
}

.confirm-dialog-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.confirm-dialog-body {
  padding: 20px 24px;
}

.confirm-dialog-body p {
  margin: 0;
  font-size: 16px;
  line-height: 1.5;
  color: #374151;
}

.confirm-dialog-footer {
  padding: 0 24px 20px;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.confirm-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 80px;
}

.confirm-btn-cancel {
  background: #f3f4f6;
  color: #374151;
}

.confirm-btn-cancel:hover {
  background: #e5e7eb;
  transform: translateY(-1px);
}

.confirm-btn-confirm {
  background: #dc2626;
  color: white;
}

.confirm-btn-confirm:hover {
  background: #b91c1c;
  transform: translateY(-1px);
}

.confirm-btn:active {
  transform: translateY(0);
}
</style>
