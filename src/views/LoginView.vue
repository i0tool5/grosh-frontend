<script setup>
import {
  onBeforeMount,
  ref,
} from 'vue';

import {
  useRouter,
} from 'vue-router';

import Keycloak from 'keycloak-js';

import AppIcon from '@/components/AppIcon.vue';
import BrandMark from '@/components/BrandMark.vue';

const keycloak = new Keycloak({
  url: `${window.location.protocol}//${window.location.host}/auth`,
  realm: 'groshekeli',
  clientId: 'groshekel',
});

const router = useRouter();
const isAuthenticated = ref(false);
const initializing = ref(true);
const initError = ref('');

onBeforeMount(async () => {
  try {
    if (window.keycloak === undefined) {
      window.keycloak = keycloak;
    }
    const authenticated = await keycloak.init();
    isAuthenticated.value = authenticated;

    if (authenticated) {
      router.push('/overview');
    }
  } catch (error) {
    console.error('Failed to initialize adapter:', error);
    initError.value = 'We could not reach the sign-in service. Please try again.';
  } finally {
    initializing.value = false;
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
  <div class="login-shell">
    <div class="aurora a1" />
    <div class="aurora a2" />
    <div class="aurora a3" />
    <div class="grain" />

    <header class="login-top">
      <div class="brand">
        <BrandMark :size="38" />
        <div>
          <b>Groshekeli</b>
          <small>Personal ledger</small>
        </div>
      </div>

      <span class="secure-pill">
        <AppIcon name="lock" :size="13" />
        Secure access
      </span>
    </header>

    <main class="login-main">
      <section class="intro" aria-label="About Groshekeli">
        <span class="eyebrow"><i /> Personal ledger</span>

        <h1>Money,<br><em>clearly.</em></h1>

        <p class="lead">
          A calm, dark ledger for every spending. Sign in to pick up right
          where you left off and keep your records in one tidy place.
        </p>

        <ul class="feature-list">
          <li>
            <span class="feature-tile mint">
              <AppIcon name="list" :size="18" />
            </span>
            <div>
              <b>Every record, one place</b>
              <span>Search, filter and review your spending history.</span>
            </div>
          </li>
          <li>
            <span class="feature-tile gold">
              <AppIcon name="shield" :size="18" />
            </span>
            <div>
              <b>Protected by Keycloak</b>
              <span>Single sign-on keeps access in trusted hands.</span>
            </div>
          </li>
          <li>
            <span class="feature-tile violet">
              <AppIcon name="sparkle" :size="18" />
            </span>
            <div>
              <b>Fast entry, instant clarity</b>
              <span>Add a spending in seconds and stay on top of it.</span>
            </div>
          </li>
        </ul>

        <div class="mini-stats">
          <div>
            <span class="overline">Access</span>
            <b>Keycloak SSO</b>
          </div>
          <div>
            <span class="overline">Ledger</span>
            <b>Private by default</b>
          </div>
        </div>
      </section>

      <section class="card auth-card" aria-label="Sign in">
        <div class="auth-brand-mobile">
          <BrandMark :size="34" />
          <div>
            <b>Groshekeli</b>
            <small>Personal ledger</small>
          </div>
        </div>

        <span class="overline auth-eyebrow">Welcome back</span>
        <h2>Sign in to your ledger</h2>
        <p class="auth-sub">
          Use your Groshekeli account to continue. New here? You can create one
          in a minute.
        </p>

        <div v-if="initError" class="form-alert">
          <AppIcon name="alert" :size="16" />
          <span>{{ initError }}</span>
        </div>

        <div v-if="initializing" class="auth-loading">
          <span class="spinner" />
          <span>Preparing secure sign-in…</span>
        </div>

        <div v-else-if="isAuthenticated" class="auth-loading">
          <AppIcon name="check" :size="18" class="success-icon" />
          <span>Signed in — opening your ledger…</span>
        </div>

        <div v-else class="auth-actions">
          <button class="primary-btn auth-btn" @click="login">
            <AppIcon name="login" :size="17" />
            Login
          </button>
          <button class="tool-btn auth-btn" @click="register">
            <AppIcon name="user" :size="17" />
            Create an account
          </button>
        </div>

        <div class="divider"><span>Secure session</span></div>

        <div class="secure-note">
          <AppIcon name="lock" :size="16" />
          <span>
            You'll be redirected to the identity provider. No passwords are
            stored in this app.
          </span>
        </div>
      </section>
    </main>

    <footer class="login-footer">
      <span>© 2026 Groshekeli</span>
      <span>Personal ledger</span>
    </footer>
  </div>
</template>

<style lang="css" scoped>
.login-shell {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 24px clamp(20px, 5vw, 64px);
}

/* ---------- top ---------- */

.login-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 4px 0;
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
}

.brand b {
  display: block;
  font-family: var(--disp);
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.brand small {
  display: block;
  margin-top: 1px;
  color: var(--dim);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.secure-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surf);
  color: var(--mut);
  font-size: 11.5px;
}

.secure-pill :deep(svg) {
  color: var(--mint);
}

/* ---------- main ---------- */

.login-main {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1fr) minmax(360px, 430px);
  align-items: center;
  gap: clamp(36px, 7vw, 96px);
  width: 100%;
  max-width: 1120px;
  margin: 0 auto;
  padding: 44px 0;
}

.intro {
  max-width: 580px;
  animation: fade-up 0.55s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border: 1px solid rgba(59, 227, 162, 0.25);
  border-radius: 20px;
  background: rgba(59, 227, 162, 0.08);
  color: var(--mint2);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.eyebrow i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 10px rgba(59, 227, 162, 0.8);
}

.intro h1 {
  margin: 18px 0 20px;
  font-family: var(--disp);
  font-size: clamp(46px, 7vw, 76px);
  font-weight: 600;
  letter-spacing: -0.035em;
  line-height: 0.96;
}

.intro h1 em {
  color: var(--mint2);
  font-style: normal;
}

.lead {
  max-width: 470px;
  margin: 0;
  color: var(--mut);
  font-size: 15px;
  line-height: 1.65;
}

.feature-list {
  display: grid;
  gap: 14px;
  margin: 30px 0 0;
  padding: 0;
  list-style: none;
}

.feature-list li {
  display: flex;
  align-items: center;
  gap: 12px;
}

.feature-tile {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 1px solid;
  border-radius: 12px;
}

.feature-tile.mint {
  border-color: rgba(59, 227, 162, 0.28);
  background: rgba(59, 227, 162, 0.1);
  color: var(--mint);
}

.feature-tile.gold {
  border-color: rgba(242, 193, 78, 0.28);
  background: rgba(242, 193, 78, 0.1);
  color: var(--gold);
}

.feature-tile.violet {
  border-color: rgba(157, 123, 255, 0.28);
  background: rgba(157, 123, 255, 0.1);
  color: var(--violet);
}

.feature-list b {
  display: block;
  font-size: 13.5px;
  font-weight: 600;
}

.feature-list span {
  display: block;
  margin-top: 1px;
  color: var(--dim);
  font-size: 12px;
}

.mini-stats {
  display: flex;
  gap: 38px;
  margin-top: 34px;
  padding-top: 22px;
  border-top: 1px solid var(--line);
}

.mini-stats b {
  display: block;
  margin-top: 4px;
  color: var(--mut);
  font-size: 13px;
  font-weight: 500;
}

/* ---------- card ---------- */

.auth-card {
  padding: 30px;
  animation: fade-up 0.55s 0.08s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.auth-card::before {
  border-radius: var(--r) var(--r) 0 0;
}

.auth-brand-mobile {
  display: none;
}

.auth-eyebrow {
  color: var(--mint);
}

.auth-card h2 {
  margin: 7px 0 8px;
  font-family: var(--disp);
  font-size: 25px;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.auth-sub {
  margin: 0 0 22px;
  color: var(--mut);
  font-size: 13px;
  line-height: 1.6;
}

.auth-actions {
  display: grid;
  gap: 10px;
}

.auth-btn {
  width: 100%;
  height: 44px;
  font-size: 13.5px;
}

.auth-loading {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 0;
  color: var(--mut);
  font-size: 13px;
}

.success-icon {
  color: var(--mint);
}

.form-alert {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 14px;
  padding: 10px 12px;
  border: 1px solid rgba(255, 107, 122, 0.3);
  border-radius: 10px;
  background: rgba(255, 107, 122, 0.08);
  color: var(--coral);
  font-size: 12.5px;
  line-height: 1.5;
}

.form-alert :deep(svg) {
  flex: none;
  margin-top: 1px;
}

.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 22px 0 16px;
  color: var(--dim);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.divider::before,
.divider::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--line);
}

.secure-note {
  display: flex;
  gap: 9px;
  color: var(--dim);
  font-size: 11.5px;
  line-height: 1.55;
}

.secure-note :deep(svg) {
  flex: none;
  margin-top: 1px;
  color: var(--mint);
}

.login-footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0 4px;
  color: var(--dim);
  font-size: 11px;
}

/* ---------- responsive ---------- */

@media (max-width: 960px) {
  .login-main {
    grid-template-columns: 1fr;
    gap: 34px;
    max-width: 520px;
    padding: 32px 0;
  }

  .intro {
    max-width: none;
  }

  .intro h1 {
    font-size: clamp(42px, 11vw, 64px);
  }

  .mini-stats {
    margin-top: 26px;
  }
}

@media (max-width: 700px) {
  .login-shell {
    padding: 18px 14px;
  }

  .login-top .brand small {
    display: none;
  }

  .secure-pill {
    display: none;
  }

  .login-main {
    padding: 24px 0;
  }

  .feature-list,
  .mini-stats {
    display: none;
  }

  .lead {
    font-size: 14px;
  }

  .auth-card {
    padding: 22px;
  }

  .auth-brand-mobile {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 22px;
    padding-bottom: 18px;
    border-bottom: 1px solid var(--line);
  }

  .auth-brand-mobile b {
    display: block;
    font-family: var(--disp);
    font-size: 17px;
    font-weight: 700;
  }

  .auth-brand-mobile small {
    display: block;
    color: var(--dim);
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .auth-card h2 {
    font-size: 22px;
  }

  .login-footer {
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }
}
</style>
