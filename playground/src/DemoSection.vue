<script setup lang="ts">
import { computed } from "vue";
import { components, type ComponentId } from "../../playground-shared/catalog";
const props = defineProps<{ slug: ComponentId }>();
const item = computed(
  () => components.find((entry) => entry.id === props.slug)!,
);
</script>
<template>
  <section
    :id="`component-${slug}`"
    :aria-labelledby="`title-${slug}`"
    class="component-demo"
  >
    <h2 :id="`title-${slug}`">
      {{ item.name }} <span>{{ item.label }}</span>
    </h2>
    <p>{{ item.description }}</p>
    <div data-slot="example"><slot /></div>
  </section>
</template>
