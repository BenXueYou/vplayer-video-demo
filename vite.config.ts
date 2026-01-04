import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import copy from 'rollup-plugin-copy'

export default defineConfig({
  plugins: [vue(),
  copy({
    targets: [
      {
        src: 'node_modules/@liveqing/liveplayer-v3/dist/component/liveplayer-lib.min.js',
        dest: 'public/assets/liveplayer', // 复制到 public 目录
      },
    ],
    hook: 'buildStart', // 确保在开发和构建模式下都执行
  }),
  ],
  server: {
    port: 3600,
    open: true,
    host: '0.0.0.0'
  }
}) 