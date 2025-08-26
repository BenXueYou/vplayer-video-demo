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
| `hideFluent` | Boolean | `false` | 隐藏流畅按钮 |
| `hideStretch` | Boolean | `true` | 隐藏拉伸按钮 |

#### HLS相关设置

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `resolution` | String | `''` | 清晰度配置(yh,fhd,hd,sd) |
| `resolutiondefault` | String | `'hd'` | 默认清晰度 |
| `playbackRates` | Array | `[0.5, 1, 2, 3]` | 倍速列表 |
| `playbackRate` | Number | `1` | 默认倍速 |

#### FLV相关设置

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `hasaudio` | Boolean | `undefined` | 是否有音频(自动判断) |
| `hasvideo` | Boolean | `undefined` | 是否有视频(自动判断) |

#### 其他功能

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| `customButtons` | String | `'录制:vjs-icon-record,开关:vjs-icon-switch'` | 自定义工具栏按钮 |
| `autofocus` | Boolean | `false` | 自动获取焦点 |
| `dblclickFullscreen` | Boolean | `true` | 双击全屏 |
| `language` | String | `''` | 语言(zh-CN/en) |
| `digitalZoom` | Boolean | `false` | 电子放大 |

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
| `forceStopRecording()` | - | - | 强制停止录制（紧急情况） |
| `recoverFromRecordingError()` | - | - | 从录制错误中恢复 |

#### 播放开关功能

| 方法名 | 参数 | 返回值 | 说明 |
|--------|------|--------|------|
| `togglePlayback()` | - | - | 切换播放开关状态 |
| `isPlaying()` | - | `Boolean` | 获取播放开关状态 |

## 功能详解

### 录制功能

LivePlayerWrapper 组件提供了完整的视频录制功能，支持将正在播放的视频录制为本地文件。

#### 录制特性
- **多格式支持**: 自动选择最佳录制格式（MP4 > WebM VP9 > WebM VP8 > WebM）
- **高质量录制**: 支持 5Mbps 视频比特率，确保录制质量
- **智能流获取**: 使用 Canvas 方法获取视频流，兼容性最佳
- **自动保存**: 录制完成后自动下载文件，文件名包含时间戳
- **录制保护**: 录制过程中阻止视频源切换，防止数据丢失

#### 录制流程
1. 用户点击录制按钮或调用 `startRecording()` 方法
2. 检查播放器状态和视频播放状态
3. 获取视频流（优先使用 Canvas 方法）
4. 创建 MediaRecorder 实例并开始录制
5. 显示录制状态指示器和计时器
6. 录制数据实时收集到内存中
7. 用户停止录制或达到最大时长限制
8. 自动保存录制文件并触发下载

#### 录制保护机制
- **页面切换保护**: 录制中切换页面会提示用户保存数据
- **视频源切换保护**: 录制中切换视频源会提示用户确认
- **播放状态切换保护**: 录制中切换播放状态会提示用户确认
- **组件卸载保护**: 组件卸载时自动停止录制

### 播放开关功能

播放开关功能允许用户动态控制视频的显示状态，而不影响播放器的控制功能。

#### 功能特性
- **状态切换**: 支持播放/暂停状态的动态切换
- **视觉反馈**: 视频隐藏时显示状态提示
- **控制栏保持**: 视频隐藏时控制栏仍然可用
- **录制保护**: 录制中切换状态会提示用户确认
- **按钮状态**: 按钮文本根据当前状态动态更新

#### 工作原理
1. 用户点击开关按钮或调用 `togglePlayback()` 方法
2. 检查录制状态，如果正在录制则提示用户确认
3. 切换 `isPlaying` 状态
4. 根据状态控制视频元素的显示/隐藏
5. 更新按钮文本（"开关" ↔ "恢复"）
6. 触发相应的事件通知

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

### 播放开关功能

```vue
<template>
  <LivePlayerWrapper
    ref="playerRef"
    :video-url="videoUrl"
    @ready="onPlayerReady"
  />
  
  <div class="controls">
    <button @click="togglePlayback">播放/暂停</button>
    <span>播放状态: {{ isPlaying ? '播放中' : '已暂停' }}</span>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import LivePlayerWrapper from './components/LivePlayerWrapper.vue'

const playerRef = ref(null)
const videoUrl = ref('https://example.com/video.m3u8')
const isPlaying = ref(true)

const onPlayerReady = (player) => {
  console.log('播放器就绪')
}

const togglePlayback = () => {
  playerRef.value?.togglePlayback()
  isPlaying.value = playerRef.value?.isPlaying() || true
}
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
    :playbackRates="[0.5, 0.75, 1, 1.25, 1.5, 2]"
    :playbackRate="1"
    :aspect="'16:9'"
  />
</template>

<script setup>
import LivePlayerWrapper from './components/LivePlayerWrapper.vue'

const vodUrl = 'https://example.com/video.mp4'
const posterUrl = 'https://example.com/poster.jpg'
</script>
```

### 自定义按钮配置

```vue
<template>
  <LivePlayerWrapper
    :video-url="videoUrl"
    :custom-buttons="customButtons"
    @customButtons="onCustomButtonClick"
  />
</template>

<script setup>
import { ref } from 'vue'
import LivePlayerWrapper from './components/LivePlayerWrapper.vue'

const videoUrl = ref('https://example.com/video.m3u8')

// 自定义按钮配置格式：按钮名:图标类名,按钮名:图标类名
const customButtons = ref('录制:vjs-icon-record,开关:vjs-icon-switch,截图:vjs-icon-spinner')

const onCustomButtonClick = (buttonName) => {
  console.log('自定义按钮点击:', buttonName)
  // 根据按钮名称执行相应操作
  switch (buttonName) {
    case '录制':
      console.log('执行录制操作')
      break
    case '开关':
      console.log('执行开关操作')
      break
    case '截图':
      console.log('执行截图操作')
      break
  }
}
</script>
```

### 高级配置示例

```vue
<template>
  <LivePlayerWrapper
    :video-url="videoUrl"
    :video-title="'高清直播流'"
    :live="true"
    :fluent="true"
    :timeout="30"
    :water-mark="'Live Stream'"
    :hideSnapshotButton="false"
    :hideFullscreenButton="false"
    :hideFluent="false"
    :hideStretch="false"
    :resolution="'yh,fhd,hd,sd'"
    :resolutiondefault="'hd'"
    :playbackRates="[0.5, 0.75, 1, 1.25, 1.5, 2, 3]"
    :playbackRate="1"
    :dblclickFullscreen="true"
    :language="'zh-CN'"
    :digitalZoom="true"
    @ready="onPlayerReady"
    @error="onError"
    @message="onMessage"
  />
</template>

<script setup>
import LivePlayerWrapper from './components/LivePlayerWrapper.vue'

const videoUrl = 'rtmp://example.com/live/stream'

const onPlayerReady = (player) => {
  console.log('播放器就绪:', player)
}

const onError = (error) => {
  console.error('播放器错误:', error)
}

const onMessage = (message) => {
  console.log('播放器消息:', message)
}
</script>
```

## 组件内部状态

LivePlayerWrapper 组件维护以下内部状态：

### 录制状态
- `isRecording`: 是否正在录制
- `recordingTime`: 当前录制时长（格式：MM:SS）
- `recordedChunks`: 录制的数据块数组
- `mediaRecorder`: MediaRecorder 实例
- `recordingStartTime`: 录制开始时间戳

### 播放状态
- `isPlaying`: 播放开关状态（true: 播放中, false: 已暂停）
- `playerRef`: LivePlayer 实例引用

### 保护状态
- `shouldBlockVideoSourceChange`: 是否阻止视频源切换
- `currentVideoSource`: 当前视频源地址
- `beforeUnloadHandler`: 页面卸载处理器

### 弹窗状态
- `showConfirmDialog`: 是否显示确认弹窗
- `confirmMessage`: 确认弹窗消息
- `confirmCallback`: 确认回调函数

## 事件处理机制

### 录制事件
- `recordingStart`: 录制开始时触发
- `recordingStop`: 录制停止时触发
- `recordingError`: 录制出错时触发

### 播放事件
- `play`: 播放开始时触发，传递当前时间
- `pause`: 暂停时触发，传递当前时间
- `ready`: 播放器就绪时触发，传递播放器实例

### 自定义按钮事件
- `customButtons`: 自定义按钮点击时触发，传递按钮名称

### 保护机制事件
- 页面卸载前检查录制状态
- 视频源切换前检查录制状态
- 播放状态切换前检查录制状态

## 支持的视频格式

- **HLS (m3u8)**: 支持多清晰度切换
- **FLV**: 支持直播流和点播
- **RTMP**: 实时消息传输协议
- **MP4**: 标准视频格式
- **WebM**: Web 视频格式

## 样式和主题

LivePlayerWrapper 组件提供了丰富的样式定制选项：

### 自定义图标
组件使用 SVG 图标，支持自定义图标：
- `record.svg`: 录制按钮图标
- `switch.svg`: 开关按钮图标  
- `camera.svg`: 截图按钮图标

### 状态指示器样式
- **录制指示器**: 红色背景，白色闪烁圆点，显示录制时长
- **视频隐藏指示器**: 半透明黑色背景，居中显示状态提示
- **确认弹窗**: 现代化设计，支持键盘快捷键

### CSS 类名
- `.live-player-wrapper`: 主容器
- `.recording-overlay`: 录制状态覆盖层
- `.recording-indicator`: 录制指示器
- `.video-hidden-overlay`: 视频隐藏覆盖层
- `.confirm-dialog-overlay`: 确认弹窗覆盖层

### 响应式设计
- 支持多种宽高比设置（16:9, 4:3, fullscreen 等）
- 自适应容器大小
- 移动端友好的控制栏布局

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
   - 录制过程中会阻止视频源切换，保护录制数据
   - 页面切换时会提示用户保存录制数据
6. **播放开关功能**:
   - 支持动态切换视频播放/暂停状态
   - 视频隐藏时仍可操作控制栏
   - 录制中切换播放状态会提示用户确认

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
   - 确认 `hideSnapshotButton` 为 `false`
   - 检查浏览器是否支持 Canvas API

4. **全屏功能异常**
   - 确认用户已与页面交互
   - 检查浏览器全屏 API 支持

5. **录制功能异常**
   - 确认在 HTTPS 环境下使用
   - 检查浏览器是否支持 MediaRecorder API
   - 确认视频正在播放状态
   - 检查用户是否授权了录制权限

6. **播放开关功能异常**
   - 确认播放器已初始化完成
   - 检查录制状态，录制中切换会提示确认
   - 确认视频源切换时录制保护是否正常工作

## 许可证

MIT License

## 更新日志

### v1.1.0
- 新增录制功能
  - 支持视频录制，自动保存为 MP4/WebM 格式
  - 录制状态显示和计时器
  - 录制保护机制，防止数据丢失
  - 最大录制时长限制（5分钟）
- 新增播放开关功能
  - 支持动态切换视频播放/暂停状态
  - 视频隐藏时仍可操作控制栏
  - 录制中切换播放状态会提示用户确认
- 新增自定义确认弹窗
  - 录制保护确认对话框
  - 支持键盘快捷键（Esc取消，Enter确认）
- 优化用户体验
  - 录制状态可视化指示器
  - 视频隐藏状态提示
  - 按钮状态动态更新

### v1.0.0
- 初始版本发布
- 支持基础播放功能
- 支持多种视频格式
- 完整的控制 API 