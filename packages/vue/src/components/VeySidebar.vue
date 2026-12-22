<script setup lang="ts">
import "../../../shared/sidebar.css";

/** 高度由宿主布局决定，仅主体滚动，底部保留常用操作。 */
</script>
<template>
  <aside class="vl-sidebar" data-ui="sidebar">
    <div class="vl-sidebar-body" data-slot="body"><slot /></div>
    <div v-if="$slots.footer" class="vl-sidebar-footer" data-slot="footer">
      <slot name="footer" />
    </div>
  </aside>
</template>
