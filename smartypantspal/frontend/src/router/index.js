// Import Vue Router modules
import { createRouter, createWebHistory } from 'vue-router';

// Import components
import main from '../views/Main/00-Main.vue';
import Login from '../views/Login/00-Login.vue';
import axios from 'axios';
import { loggedinAPI, CheckStudentTableAPI } from '@/config/ApiRoutes'
const check = true
// Define route rules
const routes = [
  {
    path: '/login', // Login page route
    name: 'Login',
    component: Login,
    // beforeEnter: async (to, from, next) => {
    //   // Execute asynchronous check function before entering the route
    //   await check_function(to, from, next);
    // }
  },
  {
    path: '/main', // Main page route
    name: 'main',
    redirect: '/main/home',
    component: main,
    // beforeEnter: async (to, from, next) => {
    //   // Execute asynchronous check function before entering the route
    //   await check_function(to, from, next);
    // },
    children: [
      // Child page routes
      {
        path: 'home', name: 'Home',
        component: () => import('../views/Main/01-Home.vue')
      },
      {
        path: 'test/', name: 'test',
        component: () => import('../views/Main/02-Test.vue'),
        children: [
          {
            path: 'history', name: 'history',
            component: () => import('../views/Main/02-Test/History.vue'),
          },
          {
            path: 'detail/:id/:class/:sessionRange', name: 'Detail',
            component: () => import('../views/Main/02-Test/Detail.vue')
          },
          {
            path: 'question/:id/:class/:sessionRange',  // 添加参数
            name: 'question',
            component: () => import('../views/Main/02-Test/Question.vue'),
            meta: { fallback: '/main/test/history' },
            beforeEnter: (to, from, next) => {
              // console.log("Received params:", to.params);
              // console.log("to.params.class", to.params.class);
              // console.log("to.params.sessionRange", to.params.sessionRange);
              // console.log("to.params.id", to.params.id);
              if (!to.params.class || !to.params.sessionRange || !to.params.id) {
                // console.log("Missing parameters", to.params);
                console.log("導航守衛已拒絕此操作");
                console.log("權限不足, 請經使用正規方式進入頁面");
                next({ name: '403' } || to.meta.fallback || from.path);  // 导航到 403 页面
              }
              else {
                // console.log("to.params.class", to.params.class);
                // console.log("to.params.sessionRange", to.params.sessionRange);
                // console.log("to.params.id", to.params.id);
                axios.get(CheckStudentTableAPI, {
                  params: {
                    class_option: to.params.class,
                    type_option: to.params.sessionRange,
                    student: to.params.id
                  },
                  withCredentials: true,
                })
                  .then(response => {
                    // console.log('response.data: ', response.data);
                    if (response.data.length === 0) {
                      next();  // 如果检查通过，继续
                    } else {
                      console.log("導航守衛已拒絕此操作");
                      next({ name: 'history' } || to.meta.fallback || from.path);  // 如果数据存在，重定向到 history
                    }
                  })
                  .catch(error => {
                    console.error('API error: ', error);
                    console.log("導航守衛已禁止此操作");
                    next({ name: '403' } || to.meta.fallback || from.path);  // API 调用失败，导航到 403 页面
                  });
              }
            },
          }



        ]
      },
      {
        path: 'practice', name: 'practice',
        component: () => import('../views/Main/03-Practice.vue')
      },
      {
        path: 'analize', name: 'analize',
        component: () => import('../views/Main/04-Analize.vue')
      },
      {
        path: 'manage', name: 'manage',
        component: () => import('../views/Main/05-Manage.vue')
      },
      {
        path: 'class', name: 'class',
        component: () => import('../views/Main/06-Class.vue')
      },
      {
        path: 'user_dashbroad', name: 'UserDashbroad',
        component: () => import('../views/Main/07-0-UserDashbroad.vue')
      },
      {
        path: 'setting', name: 'setting',
        component: () => import('../views/Main/07-1-Setting.vue')
      }
    ]
  },
  {
    path: '/', // Redirect root path to the main page's home
    redirect: '/main/home'
  },
  {
    path: '/403', // Redirect root path to the main page's home
    name: '403',
    component: () => import('../components/ResultPage/403.vue')
  },
  {
    path: '/500', // Redirect root path to the main page's home
    name: 'ServerError',
    component: () => import('../components/ResultPage/500.vue')
  },
  {
    path: '/:pathMatch(.*)', // Match all unmatched paths, redirect to the login page
    // redirect: '/login',
    name: '404',
    component: () => import('../components/ResultPage/404.vue')
  }
];

// Create router instance
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

let flag = false
// Define check function for authentication before route navigation
const check_function = async (to, from, next) => {
  console.log("--check_function--")
  if (flag) {
    console.log(`flag = ${flag}`)
    console.log(`return true`)
    return true;
  } else {
    console.log(`flag = ${flag}`)
    if (to.path === '/500') {
      console.log(`to.path = ${to.path}`)
      console.log(`return from.path('${from.path}')`)
      return from.path
    } else {
      console.log(`to.path = ${to.path}`)
      try {
        console.log(`try`)
        // Send a GET request with credentials to check user login status
        console.log(`--call API`)
        console.log({
          "localStorage.getItem('sid')":localStorage.getItem('sid'),
          "localStorage.getItem('usr')":localStorage.getItem('usr'),
          "localStorage.getItem('loggedin')":localStorage.getItem('loggedin'),
        })
        const response = await axios.get(`${loggedinAPI}?sid=${localStorage.getItem('sid')}&usr=${localStorage.getItem('usr')}&loggedin=${localStorage.getItem('loggedin')}`,
         { withCredentials: true });
        
        if (response.data[4] == 'true') {
          console.log(`response.data[4] = ${response.data[4]}`)
          // User is logged in
          console.log(response)
          flag = false
          if (to.path === '/login') {
            console.log(`to.path = ${to.path}`)
            console.log(`return from.path('${from.path}')`)
            return from.path;
          } else {
            console.log(`return true`)
            return true;
          }
        } else {
          console.log(`response.data[4] = ${response.data[4]}`)
          console.log(typeof(response.data[4]))
          console.log(response.data[4])
          console.log(`response.data[4] = ${response.data}`)
          flag = false;
          if (to.path !== '/login') {
            console.log(`to.path = ${to.path}`)
            console.log(`return '/login'`)
            return '/login';
          } else {
            console.log(`return true`)
            return true;
          }
        }
      } catch (error) {
        console.log(`error`)
        console.error(error);
        flag = true;
        console.log(`flag = ${flag}`)
        console.log(`return '/500'`)
        return '/500';
      }
    }
  }
};

router.beforeEach(async (to, from, next) => {
  const result = await check_function(to, from);
  console.log(`result = ${result}`)
  if (result === true && flag == false) {
    console.log(`result = ${result} | flag = ${flag}`)
    next()
  }
  else {
    console.log(`result = ${result} | flag = ${flag}`)
    next(result);
  }
});
// Export router instance
export default router;
