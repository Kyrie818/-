<template>
  <!-- Main component template -->
  <div class="main">
    <!-- Naive UI space with vertical alignment and content class -->
    <n-space vertical class="content">
      <!-- Naive UI card component -->
      <n-card class="card_content">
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
                </n-form-item-gi>
                <!-- Form item for password -->
                <n-form-item-gi :span="8" label="Password" path="password">
                  <n-input @keyup.enter="handleLogin" v-model:value="loginData.password" type="password" placeholder="自訂的密碼，忘了沒救" />
                </n-form-item-gi>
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
                  <n-input v-model:value="signupData.username" placeholder="學號" />
                </n-form-item-gi>
                <n-form-item-gi :span="8" label="Password" path="password">
                  <n-input @input="handlePasswordInput" v-model:value="signupData.password" type="password" placeholder="用一個好記的拜託"/>
                </n-form-item-gi>
                <n-form-item-gi first ref="rPasswordFormItemRef" :span="8" label="Repeat Password" path="Rpassword">
                  <n-input :disabled="!signupData.password" v-model:value="signupData.Rpassword" type="password" placeholder=""/>
                </n-form-item-gi>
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
import{ loginAPI, CheckNameAPI, signupAPI } from'@/config/ApiRoutes';
const message = useMessage()
const theme = defineModel()
// Define emitted events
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
// Setup the form rules of login and signup tabs.
const loginRules = {
  username: [
    { required: true,trigger: ["blur"] ,
      validator(rule, value) {
        if (!value) {
          return new Error("沒有帳號怎麼登入?");
        } else if (!/^\d{10}$/.test(value)) {
          return new Error("我就不信你的學號長這樣");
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
          return new Error("我就不信你的學號長這樣");
        }
        return true;
      },
    },
    // Add more validation rules as needed
  ],
  password: [
    { required: true, message: '你註冊哪個網站不用密碼?', trigger: 'blur' },
    { min: 6, message: '再多一點', trigger: 'blur' }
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
// Setup signup password validators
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
const handleLogin = async (e) => {
  e.preventDefault();
  try {
    const valid = await new Promise((resolve) => {
      loginForm.value?.validate((errors) => {
        resolve(!errors);
      });
    });

    if (valid) {
      const response = await axios.post(loginAPI, {
        username: loginData.value.username,
        password: loginData.value.password
      }, {
        withCredentials: true,
      });
      // console.log(response);
      emit('PermissionsUpdate', response.data[2].authInfo);
      localStorage.setItem('loggedin',response.data[2].loggedin)
      
      let sid = response.data[3];
      let usr = response.data[2].authInfo.name
      const encodedSid = btoa(sid);
      const encodedUsr = btoa(usr);
      console.log({
        sid:sid,
        encodedSid:encodedSid,
        usr:usr,
        encodedUsr:encodedUsr,
        "response.data[2].loggedin":response.data[2].loggedin,
        response:response
      })
      console.log(response.data[2].authInfo)
      localStorage.setItem('sid', encodedSid);
      localStorage.setItem('usr', encodedUsr);
      // localStorage.setItem('loggedin', true);
      router.replace({ 
        name: 'Home', 
        // query: { sid:encodedSid , usr:encodedUsr } 
      });
    } else {
      message.error("WTF");
    }
  } catch (error) {
    console.error(error);
    message.error('帳號或密碼錯誤，請再試一次');
    // message.error(`${error}`);
  }
};


// Function to handle signup (commented out for simplicity)



const check_username = async (username) => {
  let usernamecheck = false;

  try {
    const response = await axios.post(CheckNameAPI, {
      username:  signupData.value.username,
    });
    console.log(response);
    // message.warning("!!");
    if (response.data !== '沒重複!') {
      console.log(response.data);
     
      message.warning("此學號已被註冊");
      usernamecheck = false;
    } else {
     
      usernamecheck = true;
    }
  } catch (error) {
    // console.error('error', error);
  }

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(usernamecheck);
    }, 100);
  });
};

const handleSignUp = async () => {
  console.log('User entered username:', signupData.value.username);
  console.log('User entered password:',signupData.value.password)
  console.log('User entered Rpassword:',signupData.value.Rpassword)
  
  const errorText = '';
  const password = signupData.value.password;
  const password2 = signupData.value.Rpassword;
  const username = signupData.value.username;

  const checkusername = await check_username(username);

  

  if (checkusername) {
    console.log(password2);
    if (password === password2) {
      try {
        const response = await axios.post(signupAPI, {
          
          password: password,
          username: username,
        });

        message.info("註冊成功，歡迎使用者，請登入頁面!");
        
      } catch (error) {
        console.error('error', error);
      }
    }
  }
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
/* 基本樣式保持不變 */
.main {
  height: 100vh;
  width: 100vw;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgb(39, 94, 107); /* Adjust background color as needed */
  /*background-image: url('../../assets/login_bk.webp');
  background-size: cover; 
  background-position: center; */
}

.content {
  text-align: center;

}

.card_content {
  max-width: 90vw; /* 限制最大寬度，避免在較大屏幕上過寬 */
   /*background-color: rgba(24,56,71,0.4);  */
  backdrop-filter: blur(10px);
}

/* 小於1380px寬度的設備適用 */
@media (max-width: 1380px) {
  .card_content {
    width: 60vw; /* 在小屏幕上更緊湊的顯示 */
  }
  
}

/* 針對手機及小屏裝置的樣式 */
@media (max-width: 768px) {
  .card_content {
    width: 95vw; /* 在小屏幕上更緊湊的顯示 */
  }
  .card_head, .card_body, .card_footer {
    font-size: 0.8rem; /* 縮小字體大小 */
  }
}

/* 針對高解析度螢幕，如Retina顯示屏 */
@media screen and (min-resolution: 2dppx) {
  .card_content {
    padding: 1rem; /* 增加內間距以改善觸控操作的空間 */
  }
}

</style>
 