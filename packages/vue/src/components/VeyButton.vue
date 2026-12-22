<script setup lang="ts">
/**
 * @file VeyButton.vue
 * @description Veydeck 平台自研按钮组件，严格遵循 VDL 设计规范。
 */

interface Props {
  /** 按钮类型 */
  type?: "primary" | "secondary" | "danger" | "warning" | "info";
  /** 按钮尺寸 */
  size?: "small" | "default" | "large";
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否加载中 */
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  type: "secondary",
  size: "default",
  disabled: false,
  loading: false,
});

const emit = defineEmits<{
  (e: "click", event: MouseEvent): void;
}>();

/** 防止程序派发的点击绕过原生禁用状态。 */
function handleClick(event: MouseEvent) {
  if (props.disabled || props.loading) return;
  emit("click", event);
}
</script>

<template>
  <button
    class="vl-button"
    :class="[
      `vl-button--${type}`,
      `vl-button--${size}`,
      { 'is-loading': loading },
    ]"
    :disabled="disabled || loading"
    :aria-busy="loading"
    type="button"
    @click="handleClick"
  >
    <span v-if="loading" class="vl-button-loading-icon" aria-hidden="true">
      <svg class="vl-spinner" viewBox="0 0 50 50">
        <circle
          class="path"
          cx="25"
          cy="25"
          r="20"
          fill="none"
          stroke-width="5"
        ></circle>
      </svg>
    </span>
    <span class="vl-button-content">
      <slot></slot>
    </span>
  </button>
</template>

<style scoped>
.vl-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  box-sizing: border-box;
  outline: none;
  border: 1px solid transparent;
  cursor: pointer;
  white-space: nowrap;
  user-select: none;
  vertical-align: middle;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  font-family: var(--vdl-font-family);
}

.vl-button:focus-visible {
  outline: 2px solid var(--vdl-primary);
  outline-offset: 2px;
}

.vl-button.is-loading {
  cursor: progress;
}

.vl-button:disabled:not(.is-loading) {
  cursor: not-allowed;
  opacity: 0.5;
}

/* 尺寸预设 */
.vl-button--default {
  height: 32px;
  padding: 0 var(--vdl-space-3);
  font-size: var(--vdl-font-body-sm);
  border-radius: var(--vdl-radius-md);
}

.vl-button--small {
  height: 24px;
  padding: 0 var(--vdl-space-2);
  font-size: var(--vdl-font-caption);
  border-radius: var(--vdl-radius-sm);
}

.vl-button--large {
  height: 40px;
  padding: 0 var(--vdl-space-5);
  font-size: var(--vdl-font-body);
  border-radius: var(--vdl-radius-md);
}

/* 类型预设 */
.vl-button--primary {
  background-color: var(--vdl-primary);
  border-color: var(--vdl-primary);
  color: var(--vdl-text-inverse);
}
.vl-button--primary:not(:disabled):hover {
  background-color: var(--vdl-primary-hover);
  border-color: var(--vdl-primary-hover);
}
.vl-button--primary:not(:disabled):active {
  background-color: var(--vdl-primary-active);
  border-color: var(--vdl-primary-active);
}

.vl-button--secondary {
  background-color: var(--vdl-bg-muted);
  border-color: var(--vdl-border-default);
  color: var(--vdl-text-secondary);
}
.vl-button--secondary:not(:disabled):hover {
  background-color: var(--vdl-bg-hover);
  border-color: var(--vdl-border-brand);
  color: var(--vdl-text-primary);
}

.vl-button--danger {
  background-color: var(--vdl-danger);
  border-color: var(--vdl-danger);
  color: var(--vdl-text-on-danger);
}
.vl-button--danger:not(:disabled):hover {
  border-color: var(--vdl-danger-hover);
  background-color: var(--vdl-danger-hover);
}

.vl-button--warning {
  background-color: var(--vdl-warning);
  border-color: var(--vdl-warning);
  color: var(--vdl-text-inverse);
}

.vl-button--info {
  background-color: var(--vdl-bg-muted);
  border-color: var(--vdl-border-default);
  color: var(--vdl-text-muted);
}
.vl-button--info:not(:disabled):hover {
  background-color: var(--vdl-bg-hover);
  color: var(--vdl-text-secondary);
}

/* 避免行内图标受文字基线影响而偏离按钮中心。 */
.vl-button-content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

/* 保留内容的固有尺寸和无障碍名称，指示器不参与排版。 */
.vl-button.is-loading > .vl-button-content {
  opacity: 0;
}
.vl-button-loading-icon {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
}

.vl-spinner {
  animation: rotate 2s linear infinite;
  width: 14px;
  height: 14px;
}

.vl-spinner .path {
  stroke: currentColor;
  stroke-linecap: round;
  animation: dash 1.5s ease-in-out infinite;
}

@keyframes rotate {
  100% {
    transform: rotate(360deg);
  }
}

@keyframes dash {
  0% {
    stroke-dasharray: 1, 150;
    stroke-dashoffset: 0;
  }
  50% {
    stroke-dasharray: 90, 150;
    stroke-dashoffset: -35;
  }
  100% {
    stroke-dasharray: 90, 150;
    stroke-dashoffset: -124;
  }
}
</style>
