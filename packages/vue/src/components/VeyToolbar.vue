<script setup lang="ts">
import "../../../shared/toolbar.css";

/** 搜索、筛选与操作分别布局，按工具栏可用宽度换行。 */
</script>
<template>
  <div class="vl-toolbar" role="group" data-ui="toolbar">
    <div v-if="$slots.search" class="vl-toolbar-search" data-slot="search">
      <slot name="search" />
    </div>
    <div v-if="$slots.filters" class="vl-toolbar-filters" data-slot="filters">
      <slot name="filters" />
    </div>
    <div v-if="$slots.actions" class="vl-toolbar-actions" data-slot="actions">
      <slot name="actions" />
    </div>
  </div>
</template>
