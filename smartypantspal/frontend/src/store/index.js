import { defineStore } from 'pinia';

export const useUserStore = defineStore('user', {
  state: () => ({
    userData: {}
  }),
  actions: {
    setUserData(data) {
    //   console.log('Setting user data:', data); // 驗證這裡是否被調用
      this.userData = data;
      // console.log('Setting user data:', this.userData); // 驗證這裡是否被調用
    }
  }
});