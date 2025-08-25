# LivePlayer 视频播放器组件

一个基于 Vue 3 和 `@liveqing/liveplayer-v3` 的视频播放器组件，支持多种视频格式（m3u8、flv、rtmp 等）的播放和控制。

## 特性

- 🎥 支持多种视频格式：m3u8、flv、rtmp、mp4 等
- 🎮 完整的播放控制功能：播放/暂停、音量控制、全屏等
- 📸 截图功能：支持内部和外部截图
- 🎥 录制功能：支持视频录制，自动保存文件
- 🎛️ 自定义控制栏：可配置显示/隐藏各种按钮
- 📱 响应式设计：支持多种宽高比设置
- 🌐 多语言支持：中文和英文界面
- ⚡ 流畅模式：优化直播流播放体验
- 🔧 丰富的配置选项：超时设置、清晰度切换、倍速播放等

## 安装

### 依赖安装

```bash
npm install @liveqing/liveplayer-v3 video.js vue@^3.3.0
```

### 组件使用

将 `LivePlayerWrapper.vue` 组件复制到您的项目中，然后导入使用：

```vue
<script setup>
import LivePlayerWrapper from './components/LivePlayerWrapper.vue'
</script>
```

## 基础用法

```vue
<template>
  <LivePlayerWrapper
    :video-url="videoUrl"
    :video-title="'我的视频'"
    :autoplay="true"
    :controls="true"
    :live="true"
    @ready="onPlayerReady"
    @play="onPlay"
    @pause="onPause"
  />
</template>

<script setup>
import { ref } from 'vue'
import LivePlayerWrapper from './components/LivePlayerWrapper.vue'

const videoUrl = ref('https://example.com/video.m3u8')

const onPlayerReady = (player) => {
  console.log('播放器就绪:', player)
}

const onPlay = (time) => {
  console.log('开始播放，当前时间:', time)
}

const onPause = (time) => {
  console.log('暂停播放，当前时间:', time)
}
</script>
```

## API 文档

### Props 属性

#### 视频相关属性

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `videoUrl` | String | `''` | 视频流地址 |
| `videoTitle` | String | `''` | 视频右上角显示的标题 |
| `poster` | String | `''` | 视频封面图片 |
| `alt` | String | `'无信号'` | 无视频时的替代文字 |

#### 播放控制属性

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `autoplay` | Boolean | `true` | 自动播放 |
| `controls` | Boolean | `true` | 显示控制栏 |
| `loop` | Boolean | `false` | 循环播放 |
| `live` | Boolean | `true` | 是否为直播流(隐藏进度条) |
| `muted` | Boolean | `true` | 静音 |

#### 显示设置

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `aspect` | String | `'16:9'` | 宽高比(fullscreen为全屏) |
| `fluent` | Boolean | `true` | 流畅模式 |
| `stretch` | Boolean | `false` | 是否拉伸 |
| `hideBigPlayButton` | Boolean | `false` | 隐藏大播放按钮 |
| `waterMark` | String | `''` | 水印文字 |

#### 超时设置

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `timeout` | Number | `20` | m3u8加载超时(秒) |

#### 按钮显示控制

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `showCustomButton` | Boolean | `true` | 显示自定义按钮 |
| `hideSnapshotButton` | Boolean | `false` | 隐藏快照按钮 |
| `hideFullscreenButton` | Boolean | `false` | 隐藏全屏按钮 |
| `hide-fluent-button` | Boolean | `false` | 隐藏流畅按钮 |
| `hide-stretch-button` | Boolean | `false` | 隐藏拉伸按钮 |

#### HLS相关设置

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `resolution` | String | `''` | 清晰度配置(yh,fhd,hd,sd) |
| `resolutiondefault` | String | `'hd'` | 默认清晰度 |
| `playback-rates` | Array | `[0.5, 1, 2, 3]` | 倍速列表 |
| `playback-rate` | Number | `1` | 默认倍速 |

#### FLV相关设置

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `hasaudio` | Boolean | `undefined` | 是否有音频(自动判断) |
| `hasvideo` | Boolean | `undefined` | 是否有视频(自动判断) |

#### 其他功能

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `customButtons` | String | `''` | 自定义工具栏按钮 |
| `autofocus` | Boolean | `false` | 自动获取焦点 |
| `dblclick-fullscreen` | Boolean | `true` | 双击全屏 |
| `language` | String | `''` | 语言(zh-CN/en) |
| `digital-zoom` | Boolean | `false` | 电子放大 |

### Events 事件

| 事件名 | 参数 | 说明 |
|--------|------|------|
| `message` | `{ type: '', message: '' }` | m3u8加载失败 |
| `error` | `Error Object` | 播放器出错 |
| `ended` | - | 播放结束 |
| `timeupdate` | `当前时间` | 进度更新 |
| `pause` | `当前时间` | 暂停 |
| `play` | `当前时间` | 播放 |
| `fullscreen` | `true/false` | 全屏状态改变 |
| `snapOutside` | `base64数据` | 外部快照 |
| `snapInside` | `base64数据` | 内部快照 |
| `customButtons` | `按钮名称` | 自定义按钮点击 |
| `canplay` | `时长(秒)` | 可播放 |
| `volumechange` | `音量(0-1)和静音状态` | 音量改变 |
| `ready` | `播放器实例` | 播放器就绪 |
| `recordingStart` | - | 录制开始 |
| `recordingStop` | - | 录制停止 |
| `recordingError` | `错误信息` | 录制错误 |

### Methods 方法

#### 播放控制

| 方法名 | 参数 | 返回值 | 说明 |
|--------|------|--------|------|
| `play()` | - | - | 播放 |
| `pause()` | - | - | 暂停 |
| `togglePlay()` | - | - | 切换播放/暂停状态 |

#### 播放状态

| 方法名 | 参数 | 返回值 | 说明 |
|--------|------|--------|------|
| `paused()` | - | `Boolean` | 是否暂停 |

#### 播放进度

| 方法名 | 参数 | 返回值 | 说明 |
|--------|------|--------|------|
| `getCurrentTime()` | - | `Number` | 获取当前播放时间 |
| `setCurrentTime(time)` | `Number` | - | 设置播放时间 |

#### 截图功能

| 方法名 | 参数 | 返回值 | 说明 |
|--------|------|--------|------|
| `snap()` | - | - | 截图 |

#### 音量控制

| 方法名 | 参数 | 返回值 | 说明 |
|--------|------|--------|------|
| `getMuted()` | - | `Boolean` | 获取静音状态 |
| `setMuted(muted)` | `Boolean` | - | 设置静音状态 |
| `toggleMute()` | - | - | 切换静音状态 |
| `getVolume()` | - | `Number` | 获取音量(0-1) |
| `setVolume(volume)` | `Number` | - | 设置音量(0-1) |

#### 全屏控制

| 方法名 | 参数 | 返回值 | 说明 |
|--------|------|--------|------|
| `isFullscreen()` | - | `Boolean` | 是否全屏 |
| `requestFullscreen()` | - | - | 请求全屏 |
| `exitFullscreen()` | - | - | 退出全屏 |
| `toggleFullscreen()` | - | - | 切换全屏状态 |

#### 其他功能

| 方法名 | 参数 | 返回值 | 说明 |
|--------|------|--------|------|
| `getDuration()` | - | `Number` | 获取视频总时长 |
| `getPlayer()` | - | `播放器实例` | 获取播放器实例 |

#### 录制功能

| 方法名 | 参数 | 返回值 | 说明 |
|--------|------|--------|------|
| `startRecording()` | - | - | 开始录制 |
| `stopRecording()` | - | - | 停止录制 |
| `toggleRecording()` | - | - | 切换录制状态 |
| `isRecording()` | - | `Boolean` | 获取录制状态 |
| `getRecordingTime()` | - | `String` | 获取录制时间 |

## 使用示例

### 基础播放器

```vue
<template>
  <LivePlayerWrapper
    :video-url="'https://example.com/video.m3u8'"
    :video-title="'示例视频'"
    :autoplay="true"
    :controls="true"
    :live="true"
  />
</template>
```

### 自定义控制

```vue
<template>
  <div>
    <LivePlayerWrapper
      ref="playerRef"
      :video-url="videoUrl"
      :hide-snapshot-button="true"
      :hide-fullscreen-button="true"
      @ready="onPlayerReady"
    />
    
    <div class="custom-controls">
      <button @click="togglePlay">播放/暂停</button>
      <button @click="toggleMute">静音/取消静音</button>
      <button @click="takeSnapshot">截图</button>
      <button @click="toggleFullscreen">全屏</button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import LivePlayerWrapper from './components/LivePlayerWrapper.vue'

const playerRef = ref(null)
const videoUrl = ref('https://example.com/video.m3u8')

const onPlayerReady = (player) => {
  console.log('播放器就绪')
}

const togglePlay = () => {
  playerRef.value?.togglePlay()
}

const toggleMute = () => {
  playerRef.value?.toggleMute()
}

const takeSnapshot = () => {
  playerRef.value?.snap()
}

const toggleFullscreen = () => {
  playerRef.value?.toggleFullscreen()
}
</script>
```

### 事件监听

```vue
<template>
  <LivePlayerWrapper
    :video-url="videoUrl"
    @ready="onReady"
    @play="onPlay"
    @pause="onPause"
    @error="onError"
    @message="onMessage"
    @snapOutside="onSnapshot"
  />
</template>

<script setup>
import { ref } from 'vue'
import LivePlayerWrapper from './components/LivePlayerWrapper.vue'

const videoUrl = ref('https://example.com/video.m3u8')

const onReady = (player) => {
  console.log('播放器就绪:', player)
}

const onPlay = (time) => {
  console.log('开始播放，时间:', time)
}

const onPause = (time) => {
  console.log('暂停播放，时间:', time)
}

const onError = (error) => {
  console.error('播放器错误:', error)
}

const onMessage = (message) => {
  console.log('播放器消息:', message)
}

const onSnapshot = (base64Data) => {
  console.log('截图数据:', base64Data)
  // 可以下载或显示截图
}
</script>
```

### 直播流配置

```vue
<template>
  <LivePlayerWrapper
    :video-url="rtmpUrl"
    :live="true"
    :fluent="true"
    :timeout="30"
    :water-mark="'Live Stream'"
    :hide-snapshot-button="false"
    :hide-fullscreen-button="false"
  />
</template>

<script setup>
import LivePlayerWrapper from './components/LivePlayerWrapper.vue'

const rtmpUrl = 'rtmp://example.com/live/stream'
</script>
```

### 录制功能

```vue
<template>
  <LivePlayerWrapper
    ref="playerRef"
    :video-url="videoUrl"
    :custom-buttons="录制"
    @recordingStart="onRecordingStart"
    @recordingStop="onRecordingStop"
    @recordingError="onRecordingError"
  />
  
  <div class="controls">
    <button @click="toggleRecording">录制/停止</button>
    <span v-if="isRecording">录制中: {{ recordingTime }}</span>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import LivePlayerWrapper from './components/LivePlayerWrapper.vue'

const playerRef = ref(null)
const videoUrl = ref('https://example.com/video.m3u8')
const isRecording = ref(false)
const recordingTime = ref('00:00')

const onRecordingStart = () => {
  console.log('录制开始')
  isRecording.value = true
}

const onRecordingStop = () => {
  console.log('录制停止，文件已保存')
  isRecording.value = false
}

const onRecordingError = (error) => {
  console.error('录制错误:', error)
}

const toggleRecording = () => {
  playerRef.value?.toggleRecording()
  isRecording.value = playerRef.value?.isRecording() || false
}

// 定时更新录制时间
setInterval(() => {
  if (isRecording.value) {
    recordingTime.value = playerRef.value?.getRecordingTime() || '00:00'
  }
}, 1000)
</script>
```

### 点播视频配置

```vue
<template>
  <LivePlayerWrapper
    :video-url="vodUrl"
    :live="false"
    :loop="true"
    :poster="posterUrl"
    :playback-rates="[0.5, 0.75, 1, 1.25, 1.5, 2]"
    :playback-rate="1"
    :aspect="'16:9'"
  />
</template>

<script setup>
import LivePlayerWrapper from './components/LivePlayerWrapper.vue'

const vodUrl = 'https://example.com/video.mp4'
const posterUrl = 'https://example.com/poster.jpg'
</script>
```

## 支持的视频格式

- **HLS (m3u8)**: 支持多清晰度切换
- **FLV**: 支持直播流和点播
- **RTMP**: 实时消息传输协议
- **MP4**: 标准视频格式
- **WebM**: Web 视频格式

## 浏览器兼容性

- Chrome 60+
- Firefox 55+
- Safari 11+
- Edge 79+

## 注意事项

1. **HTTPS 要求**: 在 HTTPS 环境下，视频源也需要是 HTTPS
2. **CORS 配置**: 确保视频服务器配置了正确的 CORS 头
3. **格式支持**: 不同浏览器对视频格式的支持可能不同
4. **性能优化**: 对于高清视频，建议启用流畅模式
5. **录制功能**: 
   - 需要 HTTPS 环境
   - 首次录制时可能需要用户授权
   - 默认最大录制时长为 5 分钟
   - 支持 MP4 和 WebM 格式

## 故障排除

### 常见问题

1. **视频无法播放**
   - 检查视频 URL 是否有效
   - 确认视频格式是否支持
   - 检查网络连接

2. **控制栏不显示**
   - 确认 `controls` 属性为 `true`
   - 检查 CSS 样式是否被覆盖

3. **截图功能不工作**
   - 确认 `hide-snapshot-button` 为 `false`
   - 检查浏览器是否支持 Canvas API

4. **全屏功能异常**
   - 确认用户已与页面交互
   - 检查浏览器全屏 API 支持

## 许可证

MIT License

## 更新日志

### v1.0.0
- 初始版本发布
- 支持基础播放功能
- 支持多种视频格式
- 完整的控制 API 