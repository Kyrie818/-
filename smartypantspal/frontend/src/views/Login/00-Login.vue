```html
<template>
  <!-- Main component template -->
  <div class="main">
    <!-- Naive UI space with vertical alignment and content class -->
    <n-space vertical class="content">
      <!-- Naive UI card component -->
      <n-card>
        <!-- Naive UI tabs component -->
        <n-tabs
          class="card-tabs"
          default-value="signin"
          justify-content="space-evenly"
          size="large"
          animated
          pane-wrapper-style="margin: 0 -4px"
          pane-style="padding-left: 4px; padding-right: 4px; box-sizing: border-box;"
        >
          <!-- Login tab pane -->
          <n-tab-pane name="signin" tab="Login">
            <!-- Naive UI form component -->
            <n-form>
              <!-- Form item for username -->
              <n-form-item-row label="User name">
                <!-- <n-input-number v-model:value="username" type="number" :keyboard="{ ArrowUp: false, ArrowDown: false }" :show-button="false" placeholder="你可以試試輸入學號以外的，沒有用就是了" /> -->
                <n-input @keyup.enter="handleLogin" v-model:value="username" type="text" :show-button="false" placeholder="你可以試試輸入學號以外的，沒有用就是了" />
              </n-form-item-row>
              <!-- Form item for password -->
              <n-form-item-row label="Password">
                <n-input @keyup.enter="handleLogin" v-model:value="password" type="password" placeholder="自訂的密碼，忘了沒救" />
              </n-form-item-row>
            </n-form>
            <!-- Button for handling login -->
            <n-button @click="handleLogin" type="primary" block secondary strong>
              Login
            </n-button>
          </n-tab-pane>
          <!-- Signup tab pane (commented out for simplicity) -->

            <n-tab-pane name="signup" tab="Sign_up">
            <n-form ref="formRef" :model="form" :rules="rules">
              <n-form-item-row label="User name">
                <n-input v-model:value="form.username_sign_up" placeholder="Username" />
              </n-form-item-row>
              <n-form-item-row label="Password">
                <n-input v-model:value="form.password_sign_up" type="password" placeholder="Password"/>
              </n-form-item-row>
              <n-form-item-row label="Repeat Password">
                <n-input v-model:value="form.repeatPassword_sign_up" type="password" placeholder="Repeat Password"/>
              </n-form-item-row>
              <n-form-item-row label="E-mail">
                <n-input v-model:value="form.email_sign_up" placeholder="E-mail"/>
              </n-form-item-row>
            </n-form>
            <n-button @click="handleSignUp" type="primary" block secondary strong>
              Sign up
            </n-button>
          </n-tab-pane>
        </n-tabs>
      </n-card>
    </n-space>
  </div>
</template>

<script setup>
// Import necessary functions and components from Vue
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
 
const theme = defineModel()
// Define emitted events
// const emit = defineEmits(['login-success', 'themeChange']);
const emit = defineEmits(['themeChange', 'PermissionsUpdate']);
// Define reactive variables for user credentials
const username = ref('');
const password = ref('');

//sign up define
const formRef = ref(null);
const form = ref({
  username_sign_up: '',
  password_sign_up: '',
  repeatPassword_sign_up: '',
  email_sign_up: '',
})

// Get router instance
const router = useRouter();

const rules = {
  username: [
    { required: true, message: 'Please input your username', trigger: 'blur' }
  ],
  password: [
    { required: true, message: 'Please input your password', trigger: 'blur' },
    { min: 6, message: 'Password length should be at least 6 characters', trigger: 'blur' }
  ],
  repeatPassword: [
    { required: true, message: 'Please repeat your password', trigger: 'blur' },
    { validator: (rule, value) => value === form.value.password, message: 'The two passwords do not match', trigger: 'blur' }
  ],
  email: [
    { required: true, message: 'Please input your email', trigger: 'blur' },
    { type: 'email', message: 'Please input a valid email', trigger: 'blur' }
  ]
};
// Function to handle login
const handleLogin = () => {
  console.log("login triggered")
  axios.post('http://127.0.0.1/loginn', {
    email: username.value,
    password: password.value
  }, {
    withCredentials: true,
  })
    .then(response => {
      // console.log("!!!!!!!!!!!");
      // console.log("@@", response.data[2].authInfo.isboss);
      console.log('response.data[2].authInfo.isboss: ', response.data[2].authInfo.isboss)
      console.log('response: ', response.data[2].authInfo.name)
      emit('PermissionsUpdate', response.data[2].authInfo)
      router.push({ name: 'Home' }); //login success, dorect to /main/home
      // emit('login-success', response.data); //no use now
    })
    .catch(error => {
      console.error(error);
      message.error('something went wrong');
    });
};

// Function to handle signup (commented out for simplicity)

const handleSignUp = () => {
  formRef.value.validate((errors) => {
    if (!errors) {
      console.log('submit:', form.value);
      // �b?��?�z��?����??�A�Ҧp?��API
    } else {
      console.error('error submit!!', errors);
      // ?�z??��?����?
    }
  });
};


// Lifecycle hook when component is mounted
onMounted(() => {
  // Add watcher for prefers-color-scheme
  const ChangeFlag = window.matchMedia('(prefers-color-scheme: dark)');
  //send ChangeFlag to APP.vue to decided weather change theme or not (initial darkTheme) this theme-change only work for Login.vue
  theme.value = !ChangeFlag.matches
});
</script>

<style scoped>
/* Scoped CSS styles for the component */
.main {
  height: 100vh;
  width: 100vw;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgb(39, 94, 107); /* Adjust background color as needed */
}

.content {
  text-align: center;
  font-size: 32px; /* Adjust font size as needed */
  width: 20%;
}
</style>
 