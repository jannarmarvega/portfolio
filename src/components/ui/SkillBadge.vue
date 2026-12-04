<script setup>
import { computed } from 'vue'
import { iconsFor } from '../../data/skillIcons.js'

const props = defineProps({
  tags: { type: Array, default: () => [] },
})

const badges = computed(() => props.tags.map((label) => ({ label, icons: iconsFor(label) })))
</script>

<template>
  <div class="skill-badges">
    <span v-for="b in badges" :key="b.label" class="badge">
      <span v-if="b.icons.length" class="badge__icons" aria-hidden="true">
        <svg
          v-for="icon in b.icons"
          :key="icon.key"
          class="badge__icon"
          viewBox="0 0 24 24"
          :fill="icon.outline ? 'none' : icon.color"
          :stroke="icon.outline ? icon.color : 'none'"
          :stroke-width="icon.outline ? 2 : 0"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path :d="icon.path" />
        </svg>
      </span>
      <span class="badge__label">{{ b.label }}</span>
    </span>
  </div>
</template>

<style lang="scss" scoped>
@use '../../assets/styles/variables' as *;

.skill-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px 6px 8px;
  font-size: 0.8rem;
  font-weight: 500;
  line-height: 1.2;
  border-radius: $radius-full;
  background: color-mix(in srgb, var(--color-base-content, #e2e8f0) 4%, var(--color-base-100, #16213e));
  color: $color-text;
  border: 1px solid $color-border-light;
  transition: all $transition-fast;

  &:hover {
    border-color: color-mix(in srgb, var(--color-base-content, #e2e8f0) 35%, transparent);
    transform: translateY(-1px);
  }

  &__icons {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  &__icon {
    width: 16px;
    height: 16px;
    display: block;
  }
}
</style>
