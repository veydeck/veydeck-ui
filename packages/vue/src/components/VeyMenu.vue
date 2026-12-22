<script setup lang="ts">
import { computed, ref } from "vue";
import { useVeyLocale } from "../locale";
import VeyIcon from "./VeyIcon.vue";
import "../../../shared/menu.css";
/**
 * @file VeyMenu.vue
 * @description Veydeck 平台自研侧边栏菜单组件，支持分组和单选高亮，严格遵循 VDL 设计规范。
 */

export interface MenuItem {
  key: string;
  label: string;
  icon?: string;
  count?: number;
  disabled?: boolean;
}

export interface MenuCategory {
  key: string;
  label: string;
  children: MenuItem[];
}

interface Props {
  ariaLabel?: string;
  /** 当前选中的菜单项 key */
  modelValue: string;
  /** 菜单项列表 (带分组) */
  items: MenuCategory[];
}

const locale = useVeyLocale();
const messages = computed(() => locale.value.messages);

defineProps<Props>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
  (e: "change", value: string): void;
}>();

/** 选择由父组件控制，禁用项不会触发事件。 */
function handleSelect(item: MenuItem) {
  if (item.disabled) return;
  const key = item.key;
  emit("update:modelValue", key);
  emit("change", key);
}
const menuRef = ref<HTMLElement | null>(null);
/** 仅在可用按钮之间移动焦点，不改变当前选中项。 */
function handleKeydown(event: KeyboardEvent) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  const items = [
    ...(menuRef.value?.querySelectorAll<HTMLButtonElement>(
      ".vl-menu-item-button:not(:disabled)",
    ) ?? []),
  ];
  if (!items.length) return;
  const current = items.indexOf(document.activeElement as HTMLButtonElement);
  const index =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? items.length - 1
        : (current + (event.key === "ArrowDown" ? 1 : -1) + items.length) %
          items.length;
  event.preventDefault();
  items[index]?.focus();
}
</script>

<template>
  <nav
    ref="menuRef"
    class="vl-menu"
    :aria-label="ariaLabel ?? messages.controls.menu"
    @keydown="handleKeydown"
  >
    <div v-for="category in items" :key="category.key" class="vl-menu-group">
      <div class="vl-menu-group-title">{{ category.label }}</div>
      <ul class="vl-menu-items">
        <li
          v-for="item in category.children"
          :key="item.key"
          class="vl-menu-item"
          :class="{
            'is-active': modelValue === item.key,
            'is-disabled': item.disabled,
          }"
        >
          <button
            type="button"
            class="vl-menu-item-button"
            :aria-current="modelValue === item.key ? 'page' : undefined"
            :disabled="item.disabled"
            :data-key="item.key"
            @click="handleSelect(item)"
          >
            <slot name="item" :item="item" :selected="modelValue === item.key">
              <VeyIcon
                v-if="item.icon"
                class="vl-menu-item-icon"
                :name="item.icon"
                :size="16"
                decorative
              />
              <span class="vl-menu-item-label">{{ item.label }}</span>
              <span v-if="item.count != null" class="vl-menu-item-count">{{
                item.count
              }}</span>
            </slot>
          </button>
        </li>
      </ul>
    </div>
  </nav>
</template>
