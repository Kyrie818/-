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
            <n-form ref="loginForm" :model="loginData" :rules="loginRules">
              <n-grid :cols="8" :x-gap="24">
                <n-form-item-gi :span="8" label="User name" path="username">
                  <n-input @keyup.enter="handleLogin" v-model:value="loginData.username" placeholder="學號" />
                  <!-- <n-input @keyup.enter="handleLogin" v-model:value="username" type="text" :show-button="false" placeholder="你可以試試輸入學號以外的，沒有用就是了" /> -->
                </n-form-item-gi>
                <!-- Form item for password -->
                <n-form-item-gi :span="8" label="Password" path="password">
                  <n-input @keyup.enter="handleLogin" v-model:value="loginData.password" type="password" placeholder="自訂的密碼，忘了沒救" />
                </n-form-item-gi>
                <!-- <n-form-item-gi :span="12">
                  <n-button @click="handleLogin" type="primary" block strong>
                    Login
                  </n-button>
                </n-form-item-gi> -->
              </n-grid>
              <n-button @click="handleLogin" type="primary" block strong>
                Login
              </n-button>
            </n-form>
            
          </n-tab-pane>
          <!-- Signup tab pane (commented out for simplicity) -->
            <n-tab-pane name="signup" tab="Sign_up">
            <n-form ref="signupForm" :model="signupData" :rules="signupRules">
              <n-grid :cols="8" :x-gap="24">
                <n-form-item-gi :span="8" label="User name" path="username">
                  <n-input v-model:value="signupData.username" placeholder="Username" />
                </n-form-item-gi>
                <n-form-item-gi :span="8" label="Password" path="password">
                  <n-input @input="handlePasswordInput" v-model:value="signupData.password" type="password" placeholder="Password"/>
                </n-form-item-gi>
                <n-form-item-gi first ref="rPasswordFormItemRef" :span="8" label="Repeat Password" path="Rpassword">
                  <n-input :disabled="!signupData.password" v-model:value="signupData.Rpassword" type="password" placeholder="Repeat Password"/>
                </n-form-item-gi>
                <!-- <n-form-item-row label="E-mail" path="email">
                  <n-input v-model:value="signupData.email_sign_up" placeholder="E-mail"/>
                </n-form-item-gi> -->
              </n-grid>             
            </n-form>
            <n-button @click="handleSignUp" type="primary" block strong>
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
import { useMessage } from 'naive-ui';
import axios from 'axios';
const message = useMessage()
const theme = defineModel()
// Define emitted events
// const emit = defineEmits(['login-success', 'themeChange']);
const emit = defineEmits(['themeChange', 'PermissionsUpdate']);
// Define reactive variables for user credentials
//sign up define
const signupForm = ref(null);
const signupData = ref({
  username: null,
  password: null,
  Rpassword: null,
  email: null,
})
const loginForm = ref(null);
const loginData = ref({
    username: null,
    password: null,
});
// Get router instance
const router = useRouter();
const loginRules = {
  username: [
    { required: true,trigger: ["blur"] ,
      validator(rule, value) {
        if (!value) {
          return new Error("沒有帳號怎麼登入?");
        } else if (!/^\d{10}$/.test(value)) {
          return new Error("我就不信你他媽的學號長這樣");
        }
        return true;
      },
    },
    // Add more validation rules as needed
  ],
  password: [
    { required: true, message: '沒有密碼怎麼登入?', trigger: ["blur"] },
    // Add more validation rules as needed
  ],
};
const signupRules = {
  username: [
    { required: true,trigger: ["blur"] ,
      validator(rule, value) {
        if (!value) {
          // console.log(value)
          return new Error("???");
        } else if (!/^\d{10}$/.test(value)) {
          return new Error("我就不信你他媽的學號長這樣");
        }
        return true;
      },
    },
    // Add more validation rules as needed
  ],
  password: [
    { required: true, message: 'Please input your password', trigger: 'blur' },
    { min: 6, message: 'Password length should be at least 6 characters', trigger: 'blur' }
  ],
  Rpassword: [
    {
      required: true,
      message: "REPEAT Again!!!",
      trigger: ["blur"]
    },
    { validator: validatePasswordStartWith,
      message: "手殘?",
      trigger: "blur"
    },
    {
      validator: validatePasswordSame,
      message: "手殘?",
      trigger: ["blur"]
    }
  ],
  email: [
    { required: true, message: 'Please input your email', trigger: 'blur' },
    { type: 'email', message: 'Please input a valid email', trigger: 'blur' }
  ]
};
function validatePasswordStartWith(rule, value) {
  return !!signupData.value.password && signupData.value.password.startsWith(value) && signupData.value.password.length >= value.length;
}
function validatePasswordSame(rule, value) {
  return value === signupData.value.password;
}
function handlePasswordInput() {
  if (signupData.value.Rpassword) {
    rPasswordFormItemRef.value?.validate({ trigger: "blur" });
  }
}

// Function to handle login
const handleLogin = (e) => {
  // console.log("login triggered")
  // console.log("loginData.username.value", loginData.value.username)
  // console.log("loginData", loginData)
  // console.log("loginData.password.value", loginData.value.password)
  e.preventDefault();
  loginForm.value?.validate((errors) => { // 调用 validate 方法
    if (!errors) {
      axios.post('http://127.0.0.1/loginn', {
        email: loginData.value.username,
        password: loginData.value.password
      }, {
        withCredentials: true,
      })
      .then(response => {
        // console.log('response.data[2].authInfo.isboss: ', response.data[2].authInfo.isboss)
        // console.log('response: ', response.data[2].authInfo.name)
        emit('PermissionsUpdate', response.data[2].authInfo)
        router.push({ name: 'Home' });
      })
      .catch(error => {
        console.error(error);
        // message.error('帳號或密碼錯誤，請再試一次');
        message.error(`${error}`);
      });
    } else { 
      message.error("WTF");
    }
  });
};


// Function to handle signup (commented out for simplicity)

const handleSignUp = () => {
  signupForm.value?.validate((errors) => {
    if (!errors) {
      // console.log('submit:', signupData.value);
    } else {
      message.error('error submit!!', errors);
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

}
</style>
 