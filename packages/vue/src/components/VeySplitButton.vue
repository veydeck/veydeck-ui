<script setup lang="ts">
import VeyActionMenu, { type VeyAction } from "./VeyActionMenu.vue";

/** 将一个主操作与一组相关操作合并为分裂按钮。 */
defineProps<{
  label: string;
  menuLabel?: string;
  actions: VeyAction[];
  disabled?: boolean;
}>();

const emit = defineEmits<{ click: [] }>();
</script>

<template>
  <VeyActionMenu
    :primary-action="{ label, handler: () => emit('click') }"
    :label="menuLabel"
    :actions="actions"
    :disabled="disabled"
    default-icon=""
  />
</template>
