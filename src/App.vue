<script setup>
import { RouterView } from 'vue-router';
</script>

<template>
  <RouterView />
</template>

<style>
@media screen and (min-width: 1024px) {
  body, input, button {
    font-size: 16px;
  }
}

@media screen and (max-width: 1024px) {
  body {
    font-size: 14px;
  }
}

@font-face {
  font-family: "audiowide";
  src: url("/Audiowide-Regular.ttf");
  font-weight: normal;
  font-style: normal;
}

body {
  background-color: #4158D0;
  background-image: linear-gradient(43deg, #4158D0 0%, #C850C0 46%, #FFCC70 100%);
  color: #fff;
  height: 100vh;
  font-family: "audiowide", serif;
}

button {
  font-family: "audiowide", serif;
}

</style>
