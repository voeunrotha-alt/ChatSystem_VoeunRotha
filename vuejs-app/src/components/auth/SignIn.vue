<template>
  <div class="login-page">
    <div class="login-box">
      <div class="card card-outline card-primary">
        <div class="card-header text-center">
          <router-link to="/" class="h1"><b>Admin</b>LTE</router-link>
        </div>
        <div class="card-body">
          <p class="login-box-msg">Sign in to start your session</p>
          <form @submit.prevent="signIn">
            <div class="input-group mb-3">
              <input type="email" v-model="user.email" class="form-control" placeholder="Email"
                :class="{ 'is-invalid': !!userError.email }" :disabled="loading" />
              <div class="input-group-append">
                <div class="input-group-text">
                  <span class="fas fa-envelope"></span>
                </div>
              </div>
              <div class="invalid-feedback">
                {{ userError.email }}
              </div>
            </div>
            <div class="input-group mb-3">
              <input type="password" v-model="user.password" class="form-control" placeholder="Password" autocomplete
                :class="{ 'is-invalid': !!userError.password }" :disabled="loading" />
              <div class="input-group-append">
                <div class="input-group-text">
                  <span class="fas fa-lock"></span>
                </div>
              </div>
              <div class="invalid-feedback">
                {{ userError.password }}
              </div>
            </div>
            <div v-if="formError" class="alert alert-danger py-2">{{ formError }}</div>
            <div class="row">
              <div class="col-12 mb-2">
                <button type="submit" class="btn btn-primary btn-block" :disabled="loading">
                  {{ loading ? 'Signing in...' : 'Sign In' }}
                </button>
              </div>
              <div class="col-12">
                <button type="button" class="btn btn-success btn-block" :disabled="loading" @click="fastLogin">
                  {{ loading ? 'Please wait...' : 'Fast Login (Demo)' }}
                </button>
              </div>
            </div>
          </form>
          <p class="mt-3 mb-0 text-center text-muted small">
            Demo: demo@chatsystem.com / password
          </p>
          <p class="mb-0 mt-2">
            <router-link :to="{ name: 'auth.signup' }" class="text-center">Register a new membership</router-link>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import { reactive, ref } from "vue";
import { apiSignIn } from "@/functions/api/auth";
import { useUserStore } from "@/stores/user";

const router = useRouter();
const userStore = useUserStore();
const loading = ref(false);
const formError = ref("");

const DEMO = {
  email: "demo@chatsystem.com",
  password: "password",
};

const user = reactive({
  email: DEMO.email,
  password: DEMO.password,
});

const userError = reactive({
  email: "",
  password: "",
});

function clearErrors() {
  userError.email = "";
  userError.password = "";
  formError.value = "";
}

async function doLogin(credentials) {
  clearErrors();
  loading.value = true;
  try {
    const { data } = await apiSignIn(credentials);
    userStore.setState(data.user);
    userStore.setSanctumToken(data.token);
    // Skip re-verify on next navigation — user + token already set
    userStore.markFreshLogin();
    await router.replace({ name: "dashboard" });
  } catch (error) {
    const { response } = error;
    if (!response) {
      formError.value = error.message || "Network error. Is Laravel running on :8000?";
      return;
    }
    const { status, data } = response;
    if (status === 422 && data.errors) {
      Object.keys(userError).forEach((key) => {
        userError[key] = data.errors[key] ? data.errors[key][0] : "";
      });
      formError.value = data.message || "Validation failed.";
      return;
    }
    formError.value = data?.message || "Sign in failed.";
  } finally {
    loading.value = false;
  }
}

function signIn() {
  return doLogin({ email: user.email, password: user.password });
}

function fastLogin() {
  user.email = DEMO.email;
  user.password = DEMO.password;
  return doLogin({ ...DEMO });
}
</script>
