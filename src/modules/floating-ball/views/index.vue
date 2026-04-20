<template>
  <Ball />
</template>

<script setup lang="ts">
import Ball from '../components/Ball.vue'
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  background: transparent;
  overflow: hidden;
}

#app {
  width: 100%;
  height: 100%;
}
</style>