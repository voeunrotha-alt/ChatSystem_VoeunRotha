import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'admin-lte/dist/js/adminlte.min.js';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import App from './App.vue';
import router from './router';
import { useUserStore } from '@/stores/user';
import { apiVerify } from '@/functions/api/auth';

const app = createApp(App);

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);
app.use(pinia);
app.use(router);
app.mount('#app');

const userStore = useUserStore();

router.beforeEach(async (to) => {
  const { guarded } = to.meta;
  if (guarded === undefined) {
    return;
  }

  const token = userStore.getSanctumToken();

  // Fresh login: trust token + user already set — go straight to dashboard
  if (token && userStore.isAuthenticated && userStore.consumeFreshLogin()) {
    if (!guarded) {
      return { name: 'dashboard' };
    }
    return;
  }

  if (token) {
    // Only hit /verify when we have a token but incomplete local state,
    // or when opening a guarded page from a cold start.
    if (!userStore.isAuthenticated || guarded) {
      try {
        const response = await apiVerify(token);
        userStore.setState(response.data.user);
      } catch {
        userStore.reset();
      }
    }
  } else if (userStore.isAuthenticated) {
    userStore.resetState();
  }

  if (guarded && !userStore.isAuthenticated) {
    return { name: 'auth.signin' };
  }
  if (!guarded && userStore.isAuthenticated) {
    return { name: 'dashboard' };
  }
});
