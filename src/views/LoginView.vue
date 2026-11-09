<script setup>
import {
  onBeforeMount,
  ref,
} from 'vue';

import {
  useRouter
} from 'vue-router';

import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
    url: `${window.location.protocol}//${window.location.host}/auth`,
    realm: "groshekeli",
    clientId: "groshekel"
});

let is_authenticated = ref(false);
let router = useRouter();

onBeforeMount(async () => {
  try {
    if (window.keycloak === undefined) {
      window.keycloak = keycloak;
    }
    const authenticated = await keycloak.init();
    is_authenticated.value = authenticated;
    
    if (!authenticated) {
      console.log('User is not authenticated');
    } else {
      console.log('User is authenticated');
      router.push("/account");
    }
  } catch (error) {
      console.error('Failed to initialize adapter:', error);
  }
});

async function login() {
  await keycloak.login();
}

async function register() {
  await keycloak.register();
}

</script>

<template>
  <div class="container">
    <div>
      <button v-show="!is_authenticated" @click="login">Login</button>
      <button v-show="!is_authenticated" @click="register">Register</button>
    </div>
  </div>
</template>

<style lang="css" scoped>
button {
  width: 120px;
  height: 50px;
  background-color: unset;
  border-radius: 7px;
  color: rgb(255, 255, 255);
  border-width: 1px;
  cursor: pointer;
  border-style: solid;
  border-color: white;
  margin: 3px;
  font-size: 1em;
}

.container {
  display: flex;
  width: 100%;
  height: 90vh;
  align-items: center;
  justify-content: center;
}

</style>
