<template>
  <div ref="containerRef" class="video-player-wrapper">
    <video
      ref="videoRef"
      :src="src"
      :data-poster="poster"
      playsinline
      crossorigin="anonymous"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
import Plyr from "plyr";
import "plyr/dist/plyr.css";

const props = defineProps<{
  src: string;
  poster?: string;
  startTime?: number;
}>();

const emit = defineEmits<{
  timeupdate: [currentTime: number];
  ended: [];
}>();

const containerRef = ref<HTMLDivElement | null>(null);
const videoRef = ref<HTMLVideoElement | null>(null);
let plyr: Plyr | null = null;

function initPlyr() {
  if (!videoRef.value) return;
  plyr?.destroy();
  plyr = new Plyr(videoRef.value, {
    controls: [
      "play-large",
      "play",
      "progress",
      "current-time",
      "duration",
      "mute",
      "volume",
      "settings",
      "pip",
      "airplay",
      "fullscreen",
    ],
    settings: ["speed"],
    speed: { selected: 1, options: [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] },
    hideControls: true,
    clickToPlay: true,
    disableContextMenu: false,
    keyboard: { focused: false, global: true },
    tooltips: { controls: true, seek: true },
    fullscreen: { enabled: true, fallback: true, iosNative: true },
  });

  if (props.startTime != null && props.startTime > 0) {
    plyr.currentTime = props.startTime;
  }

  plyr.on("timeupdate", () => {
    if (plyr) emit("timeupdate", plyr.currentTime);
  });
  plyr.on("ended", () => emit("ended"));
}

function destroyPlyr() {
  plyr?.destroy();
  plyr = null;
}

function getCurrentTime(): number {
  return plyr ? plyr.currentTime : 0;
}

function setCurrentTime(seconds: number) {
  if (plyr) plyr.currentTime = seconds;
}

defineExpose({ getCurrentTime, setCurrentTime, plyr });

watch(() => props.src, (newSrc, oldSrc) => {
  if (newSrc !== oldSrc && plyr) {
    destroyPlyr();
    initPlyr();
  }
});

watch(() => props.startTime, (val) => {
  if (val != null && val > 0 && plyr) {
    plyr.currentTime = val;
  }
});

onMounted(initPlyr);
onBeforeUnmount(destroyPlyr);
</script>

<style scoped>
.video-player-wrapper {
  width: 100%;
  height: 100%;
  background: #000;
}
.video-player-wrapper :deep(.plyr) {
  height: 100%;
  --plyr-color-main: #0284c7;
  --plyr-video-background: #000;
}
.video-player-wrapper :deep(.plyr--video) {
  border-radius: 0;
}
</style>
