<template>
  <div class="app">
    <h1>LivePlayer 视频播放器演示</h1>

    <div class="player-container">
      <LivePlayerWrapper
        ref="playerRef"
        :video-url="videoUrl"
        :video-title="videoTitle"
        controls
        :live="true"
        @ready="onPlayerReady"
        @play="onPlay"
        @pause="onPause"
        @error="onError"
        @ended="onEnded "
        @message="onMessage"
        @snapOutside="onSnapOutside"
        @snapInside="onSnapInside"
        @recordingStart="onRecordingStart"
        @recordingStop="onRecordingStop"
        @recordingError="onRecordingError"
        :hide-snapshot-button="false"
      />
    </div>

    <div class="controls">
      <h3>控制面板</h3>
      <div class="control-buttons">
        <button @click="togglePlay">播放/暂停</button>
        <button @click="toggleMute">静音/取消静音</button>
        <button @click="takeSnapshot">截图</button>
        <button @click="toggleFullscreen">全屏/退出全屏</button>
        <button @click="setVolume(0.5)">设置音量 50%</button>
        <button @click="setVolume(1)">设置音量 100%</button>
        <button
          @click="toggleRecordingViaPlayer"
          :class="{ recording: isRecording }"
        >
          {{ isRecording ? "结束录制" : "开始录制" }}
        </button>
      </div>

      <!-- 截图状态显示 -->
      <div
        v-if="snapshotStatus"
        class="snapshot-status"
        :class="{
          'status-success': snapshotStatus.includes('成功'),
          'status-error': snapshotStatus.includes('失败'),
        }"
      >
        {{ snapshotStatus }}
      </div>

      <!-- 录制状态显示 -->
      <div
        v-if="recordingStatus"
        class="recording-status"
        :class="{
          'status-success': recordingStatus.includes('成功'),
          'status-error': recordingStatus.includes('失败'),
        }"
      >
        {{ recordingStatus }}
      </div>
    </div>

    <div class="url-input">
      <h3>视频源设置</h3>
      <input
        v-model="videoUrl"
        placeholder="请输入视频流地址 (m3u8, flv, rtmp 等)"
        style="width: 100%; padding: 8px; margin-bottom: 10px"
      />
      <button @click="loadVideo">加载视频</button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted, watch } from "vue";
import LivePlayerWrapper from "./components/LivePlayerWrapper.vue";

// 播放器引用
const playerRef = ref<InstanceType<typeof LivePlayerWrapper> | null>(null);

// 视频源配置
// const videoUrl = ref("https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"); // 默认测试流
// const videoUrl = ref("http://117.149.14.2:7935/live/1581F8HGX255D00A0DJQ-99-0-0_1.flv"); // 默认测试流
// const videoUrl = ref("http://192.168.1.150:8081/live/stream_key.live.flv"); // 默认测试流
const videoUrl = ref("http://117.149.14.2:8900/cloud-bucket/media/0/2025-12-29/111715/2005478188881408002_%E5%A4%A7%E7%96%86%E6%9C%BA%E5%9C%BA3_20251229112444_01_T.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=admin%2F20251229%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20251229T065045Z&X-Amz-Expires=604800&X-Amz-SignedHeaders=host&X-Amz-Signature=9e4f5680904522d6182effd9cae94284e5f9de8853088fc9aeae33790539294b"); // 默认测试流
const videoTitle = ref("LivePlayer 演示视频");

// 播放器状态
const currentTime = ref(0);

const volume = ref(1);
const isMuted = ref(true);
const isFullscreen = ref(false);
const snapshotStatus = ref(""); // 截图状态提示

const onEnded = (time: number) => {
  console.log("播放结束，当前时间:", time);
  currentTime.value = time;
};

// 录制相关状态
const isRecording = ref(false);
const recordingStatus = ref("");

// 播放器事件处理
const onPlayerReady = (player: any) => {
  console.log("播放器就绪:", player);
};

const onPlay = (time: number) => {
  console.log("播放开始，当前时间:", time);
  currentTime.value = time;
};

const onPause = (time: number) => {
  console.log("播放暂停，当前时间:", time);
  currentTime.value = time;
};

const onError = (error: any) => {
  console.error("播放器错误:", error);
};

const onMessage = (message: any) => {
  console.log("播放器消息:", message);
};

const onSnapOutside = (data: string) => {
  console.log("外部快照数据:", data);
  if (data) {
    snapshotStatus.value = "外部截图成功，正在下载...";
    const link = document.createElement("a");
    link.href = data;
    link.download = `snapshot_${Date.now()}.png`;
    link.click();

    // 3秒后清除状态
    setTimeout(() => {
      snapshotStatus.value = "";
    }, 3000);
  } else {
    snapshotStatus.value = "外部截图失败：未获取到数据";
  }
};

const onSnapInside = (data: string) => {
  console.log("内部快照数据:", data);
  if (data) {
    snapshotStatus.value = "内部截图成功";
    // 3秒后清除状态
    setTimeout(() => {
      snapshotStatus.value = "";
    }, 3000);
  }
};

// 录制相关事件处理
const onRecordingStart = () => {
  console.log("录制开始");
  recordingStatus.value = "录制已开始";
  isRecording.value = true;
};

const onRecordingStop = () => {
  console.log("录制停止");
  recordingStatus.value = "录制已停止，文件已保存";
  isRecording.value = false;
  setTimeout(() => {
    recordingStatus.value = "";
  }, 3000);
};

const onRecordingError = (error: string) => {
  console.error("录制错误:", error);
  recordingStatus.value = error;
  setTimeout(() => {
    recordingStatus.value = "";
  }, 5000);
};

// 控制方法
const togglePlay = () => {
  playerRef.value?.togglePlay();
};

const toggleMute = () => {
  playerRef.value?.toggleMute();
  isMuted.value = playerRef.value?.getMuted() || false;
};

const takeSnapshot = () => {
  try {
    if (!playerRef.value) {
      snapshotStatus.value = "播放器未初始化";
      console.warn("播放器未初始化");
      return;
    }

    snapshotStatus.value = "正在截图...";
    const snapshotData = playerRef.value.snap();
    if (snapshotData) {
      snapshotStatus.value = "截图成功，正在下载...";
      console.log("截图成功");
      // 自动下载截图
      const link = document.createElement("a");
      link.href = snapshotData;
      link.download = `snapshot_${Date.now()}.png`;
      link.click();

      // 3秒后清除状态
      setTimeout(() => {
        snapshotStatus.value = "";
      }, 3000);
    } else {
      snapshotStatus.value = "截图失败：未获取到数据";
      console.warn("截图失败：未获取到数据");
    }
  } catch (error: any) {
    snapshotStatus.value = "截图失败：" + (error?.message || "未知错误");
    console.error("截图失败:", error);
  }
};

const toggleFullscreen = () => {
  playerRef.value?.toggleFullscreen();
  isFullscreen.value = playerRef.value?.isFullscreen() || false;
};

const setVolume = (vol: number) => {
  playerRef.value?.setVolume(vol);
  volume.value = vol;
};

const loadVideo = () => {
  if (videoUrl.value) {
    console.log("加载新视频:", videoUrl.value);
  }
};

const toggleRecordingViaPlayer = () => {
  playerRef.value?.toggleRecording();
  // 延迟更新状态，确保录制状态已经改变
  setTimeout(() => {
    isRecording.value = playerRef.value?.isRecording() || false;
  }, 100);
};

// 组件卸载时清理
onUnmounted(() => {
  if (isRecording.value) {
    playerRef.value?.stopRecording();
  }
});

// 定期更新播放器状态
onMounted(() => {});
</script>

<style scoped>
.app {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: Arial, sans-serif;
}

h1 {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
}

.player-container {
  margin-bottom: 30px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.controls {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.control-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}

.control-buttons button {
  padding: 8px 16px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.control-buttons button:hover {
  background: #0056b3;
}

.control-buttons button.recording {
  background: #dc3545;
  animation: pulse 2s infinite;
}

.control-buttons button.recording:hover {
  background: #c82333;
}

@keyframes pulse {
  0% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.05);
  }

  100% {
    transform: scale(1);
  }
}

.snapshot-status,
.recording-status {
  padding: 10px;
  border-radius: 4px;
  margin-top: 10px;
  font-weight: bold;
}

.status-success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.video-info {
  background: white;
  padding: 15px;
  border-radius: 4px;
  border: 1px solid #ddd;
}

.video-info h4 {
  margin-top: 0;
  color: #333;
}

.video-info p {
  margin: 5px 0;
  color: #666;
}

.url-input {
  background: #f5f5f5;
  padding: 20px;
  border-radius: 8px;
}

.url-input h3 {
  margin-top: 0;
  color: #333;
}

.url-input button {
  padding: 8px 16px;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.url-input button:hover {
  background: #218838;
}
</style>
