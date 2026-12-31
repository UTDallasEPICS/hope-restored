<!-- components/HeaderComponent.vue -->
<template>
  <header class="site-header print:hidden">
    <!-- Top bar: site name -->
    <div class="header-top">
      <div class="header-top-inner">
        <NuxtLink to="/Home" class="site-name-link" aria-label="Go to home page">
          <h1 class="site-name">Hope Restored Missions</h1>
        </NuxtLink>
      </div>
    </div>
    <!-- Bottom bar: navigation -->
    <nav class="header-nav" aria-label="Main navigation" @keydown.esc="mobileMenuOpen = false">
      <button
        type="button"
        class="nav-toggle w-full items-center justify-between px-4 py-3 text-base font-semibold text-gray-800 bg-white border-2 border-gray-200 rounded-lg"
        :aria-expanded="mobileMenuOpen"
        aria-controls="main-navigation-links"
        aria-label="Select page"
        @click="mobileMenuOpen = !mobileMenuOpen"
      >
        <span class="flex-1 text-left">{{ currentPageLabel }}</span>
        <i class="fas" :class="mobileMenuOpen ? 'fa-chevron-up' : 'fa-chevron-down'" aria-hidden="true"></i>
        <span class="ml-2 inline-flex items-center text-gray-500" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" class="w-4 h-4" fill="currentColor">
            <path d="M342.6 534.6C330.1 547.1 309.8 547.1 297.3 534.6L137.3 374.6C124.8 362.1 124.8 341.8 137.3 329.3C149.8 316.8 170.1 316.8 182.6 329.3L320 466.7L457.4 329.4C469.9 316.9 490.2 316.9 502.7 329.4C515.2 341.9 515.2 362.2 502.7 374.7L342.7 534.7zM502.6 182.6L342.6 342.6C330.1 355.1 309.8 355.1 297.3 342.6L137.3 182.6C124.8 170.1 124.8 149.8 137.3 137.3C149.8 124.8 170.1 124.8 182.6 137.3L320 274.7L457.4 137.4C469.9 124.9 490.2 124.9 502.7 137.4C515.2 149.9 515.2 170.2 502.7 182.7z"/>
          </svg>
        </span>
      </button>
      <ul
        id="main-navigation-links"
        class="nav-list"
        :class="{ 'nav-list--unauth': !isAuthenticated, 'nav-list--open': mobileMenuOpen }"
        @click="mobileMenuOpen = false"
      >
        <template v-if="isAuthenticated">
          <li>
            <NuxtLink to="/Home" class="nav-link" exact-active-class="nav-link--active">
              <i class="fas fa-home" aria-hidden="true"></i>
              <span>Home</span>
            </NuxtLink>
          </li>
          <li v-if="hasStaffAccess">
            <NuxtLink to="/reports" class="nav-link" exact-active-class="nav-link--active">
              <i class="fas fa-chart-bar" aria-hidden="true"></i>
              <span>Reports</span>
            </NuxtLink>
          </li>
          <li v-if="isAdmin">
            <NuxtLink to="/activity" class="nav-link" exact-active-class="nav-link--active">
              <i class="fas fa-clock-rotate-left" aria-hidden="true"></i>
              <span>Activity</span>
            </NuxtLink>
          </li>
          <li v-if="hasStaffAccess">
            <NuxtLink to="/inventory" class="nav-link" exact-active-class="nav-link--active">
              <i class="fas fa-box" aria-hidden="true"></i>
              <span>Inventory</span>
            </NuxtLink>
          </li>
          <li v-if="hasStaffAccess">
            <NuxtLink to="/checkout" class="nav-link" exact-active-class="nav-link--active">
              <i class="fas fa-shopping-cart" aria-hidden="true"></i>
              <span>Checkout</span>
            </NuxtLink>
          </li>
          <li v-if="isAdmin">
            <NuxtLink to="/accounts" class="nav-link" exact-active-class="nav-link--active">
              <i class="fas fa-users" aria-hidden="true"></i>
              <span>Accounts</span>
            </NuxtLink>
          </li>
          <li v-if="isAdmin">
            <NuxtLink to="/qr-code" class="nav-link" exact-active-class="nav-link--active">
              <i class="fas fa-shopping-cart" aria-hidden="true"></i>
              <span>QR Codes</span>
            </NuxtLink>
          </li>
                    <li v-if="isAdmin">
            <NuxtLink to="/categories" class="nav-link" exact-active-class="nav-link--active">
              <i class="fas fa-tags" aria-hidden="true"></i>
              <span>Categories</span>
            </NuxtLink>
          </li>
          <li>
            <button type="button" class="nav-link" @click="handleSignOut">
              <i class="fas fa-right-from-bracket" aria-hidden="true"></i>
              <span>Logout</span>
            </button>
          </li>
        </template>
        <template v-else>
          <li>
            <NuxtLink to="/Home" class="nav-link" exact-active-class="nav-link--active">
              <i class="fas fa-home" aria-hidden="true"></i>
              <span>Home</span>
            </NuxtLink>
          </li>
          <li>
            <NuxtLink to="/login" class="nav-link" exact-active-class="nav-link--active">
              <i class="fas fa-right-to-bracket" aria-hidden="true"></i>
              <span>Login</span>
            </NuxtLink>
          </li>
        </template>
      </ul>
    </nav>
  </header>
</template>



<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { navigateTo, useRoute } from "nuxt/app";
import { authClient } from "../../lib/auth-client";
import { qrLoginTarget } from "../../utils/permissions";

const sessionState = authClient.useSession();
const isAuthenticated = computed(() => Boolean(sessionState.value?.data));
const isAdmin = computed(() => sessionState.value?.data?.user.role === "admin");
const hasStaffAccess = computed(() => isAdmin.value || sessionState.value?.data?.user.role === "staff");
const route = useRoute();
const mobileMenuOpen = ref(false);
const currentPageLabel = computed(() => {
  const pageLabels: Record<string, string> = {
    home: "Home",
    reports: "Reports",
    activity: "Activity",
    inventory: "Inventory",
    checkout: "Checkout",
    accounts: "Accounts",
    "qr-code": "QR Codes",
    categories: "Categories",
    login: "Login",
  };
  return pageLabels[route.path.split("/")[1]?.toLowerCase() ?? ""] ?? "Select page";
});

watch(() => route.fullPath, () => {
  mobileMenuOpen.value = false;
});

if (typeof window !== "undefined") {
  watch(
    () => route.fullPath,
    (path) => {
      sessionStorage.setItem("hr:lastRouteBeforeReload", path);
    },
    { immediate: true },
  );

  watch(
    isAuthenticated,
    (authed) => {
      if (authed && route.path === "/login") {
        const target = qrLoginTarget(route.query.redirect);
        void navigateTo(target || "/Home");
      }
    },
    { immediate: true },
  );
}

const handleSignOut = async () => {
  try {
    await authClient.signOut();
  } finally {
    await navigateTo("/login");
  }
};


</script>

<style scoped>
.site-header {
  flex-shrink: 0;
  background: #fff;
}

/* Top bar: site name */
.header-top {
  background: #fff;
  padding: clamp(0.5rem, 1.2vw, 0.75rem) clamp(1rem, 3vw, 2rem);
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.header-top-inner {
  max-width: 1400px;
  margin: 0;
}

.site-name {
  margin: 0;
  font-family: 'sans-serif', Arial;
  font-size: clamp(1.25rem, 2.5vw + 0.5rem, 1.65rem);
  font-weight: 700;
  color: #878787;
  letter-spacing: 0.06em;
}

.site-name-link {
  text-decoration: none;
  color: inherit;
  display: inline-flex;
  align-items: center;
}

/* Bottom bar: nav links */
.header-nav {
  background: #fff;
  padding: 0 clamp(0.25rem, 1.5vw, 1.5rem);
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.nav-toggle {
  display: none;
}

.nav-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: nowrap;
  align-items: stretch;
  width: 100%;
  max-width: 1400px;
  min-height: clamp(2.35rem, 5.5vw, 3.1rem);
  gap: clamp(0.125rem, 0.8vw, 0.75rem);
}

.nav-list li {
  display: flex;
  flex: 1 1 0;
  min-width: 0;
}

.nav-list--unauth li {
  flex: 0 0 auto;
}

.nav-list--unauth .nav-link {
  width: auto !important;
  justify-content: flex-start !important;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-width: 0;
  gap: clamp(0.1em, 0.4vw, 0.35em);
  padding: clamp(0.45rem, 1vw, 0.65rem) clamp(0.1rem, 0.6vw, 0.75rem);
  font-family: 'sans-serif', Arial;
  font-size: clamp(0.625rem, 1.6vw + 0.35rem, 1.1rem);
  font-weight: 700;
  letter-spacing: clamp(0, 0.02em, 0.05em);
  white-space: nowrap;
  color: #878787;
  text-decoration: none;
  border: none;
  background: transparent;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.nav-link:hover {
  color: #555;
}

.nav-link--active {
  color: #000000;
  border-bottom-color: rgba(0, 0, 0, 0.2);
}

.nav-link i {
  font-size: 0.95em;
  opacity: 0.9;
}

@media (width < 768px) {
  .header-nav {
    position: relative;
    padding: 0.75rem 1rem;
    overflow: visible;
    z-index: 20;
  }

  .nav-toggle {
    display: flex;
  }

  .nav-list {
    display: none;
    position: absolute;
    top: calc(100% - 0.5rem);
    left: 1rem;
    right: 1rem;
    width: auto;
    min-height: 0;
    max-height: 18rem;
    overflow-y: auto;
    background: #fff;
    border: 2px solid #e5e7eb;
    border-radius: 0.5rem;
    box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  }

  .nav-list--open {
    display: block;
  }

  .nav-list .nav-link {
    width: 100% !important;
    justify-content: flex-start !important;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
    font-size: 1rem;
    font-weight: 600;
    color: #1f2937;
    margin-bottom: 0;
    border-bottom: 0;
  }

  .nav-link:hover,
  .nav-link--active {
    background: #f3f4f6;
  }
}
</style>
