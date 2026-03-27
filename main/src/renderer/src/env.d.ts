/// <reference types="vite/client" />

// 补充 immer 内部类型导出，解决 zustand/immer 中间件的 TS4023 错误
// （WritableNonArrayDraft 未被 immer 公开导出，但被 zustand 的类型推导引用）
declare module 'immer' {
  export type WritableNonArrayDraft<T> = {
    -readonly [K in keyof T]: Draft<T[K]>
  }
}
