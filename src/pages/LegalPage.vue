<script setup>
import AppLayout from "../Layout/AppLayout.vue";
import LegalContent from "../components/LegalContent.vue";

defineProps({
  // 'privacy' | 'terms' — which tab to open first (set per route)
  initialTab: { type: String, default: "privacy" },
});
</script>

<template>
  <app-layout>
    <LegalContent :initial-tab="initialTab" />
  </app-layout>
</template>
