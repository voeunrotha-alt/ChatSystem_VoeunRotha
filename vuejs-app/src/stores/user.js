import { defineStore } from 'pinia';

export const useUserStore = defineStore('user', {
  state: () => ({
    id: null,
    name: null,
    email: null,
    // When true, skip /api/verify on the next guarded navigation (just logged in)
    skipNextVerify: false,
  }),
  getters: {
    isAuthenticated: (state) => !!state.id,
  },
  actions: {
    setState(user) {
      this.id = user.id;
      this.name = user.name;
      this.email = user.email;
    },
    resetState() {
      this.id = null;
      this.name = null;
      this.email = null;
      this.skipNextVerify = false;
    },

    setSanctumToken(token) {
      localStorage.setItem('SANCTUM-TOKEN', token);
    },
    getSanctumToken() {
      return localStorage.getItem('SANCTUM-TOKEN');
    },
    removeSanctumToken() {
      localStorage.removeItem('SANCTUM-TOKEN');
    },

    markFreshLogin() {
      this.skipNextVerify = true;
    },
    consumeFreshLogin() {
      if (this.skipNextVerify) {
        this.skipNextVerify = false;
        return true;
      }
      return false;
    },

    reset() {
      this.resetState();
      this.removeSanctumToken();
    },
  },
  persist: {
    pick: ['id', 'name', 'email'],
  },
});
