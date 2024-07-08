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
  },
  {
    path: '/main', // Main page route
    name: 'main',
    redirect: '/main/home',
    component: main,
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
            path: 'detail/:id/:class/:sessionRange/:score', name: 'Detail',
            component: () => import('../views/Main/02-Test/Detail.vue')
          },
          {
            path: 'question/:id/:class/:sessionRange',  // 添加参数
            name: 'question',
            component: () => import('../views/Main/02-Test/Question.vue'),
            meta: { fallback: '/main/test/history' },
            beforeEnter: (to, from, next) => {
              if (!to.params.class || !to.params.sessionRange || !to.params.id) {
                next({ name: '403' } || to.meta.fallback || from.path);  // 导航到 403 页面
              }
              else {
                axios.get(CheckStudentTableAPI, {
                  params: {
                    class_option: to.params.class,
                    type_option: to.params.sessionRange,
                    student: to.params.id
                  },
                  withCredentials: true,
                })
                  .then(response => {
                    if (response.data.length === 0) {
                      next();  // 如果检查通过，继续
                    } else {
                      next({ name: 'history' } || to.meta.fallback || from.path);  // 如果数据存在，重定向到 history
                    }
                  })
                  .catch(error => {
                    next({ name: '403' } || to.meta.fallback || from.path);  // API 调用失败，导航到 403 页面
                  });
              }
            },
          }



        ]
      },
      {
        path: 'practice', name: 'practice',
        component: () => import('../views/Main/03-Practice.vue'),
        children: [
          {
            path: 'record', name: 'record',
            component: () => import('../views/Main/03-Practice/History.vue'),
          },
          {
            path: 'quiz/:id/:class/:sessionRange', name: 'quiz',
            component: () => import('../views/Main/03-Practice/Question.vue')
          },
          
        ]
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
  if (flag) {
    return true;
  } else {
    if (to.path === '/500') {
      return from.path
    } else {
      try {
        // Send a GET request with credentials to check user login status
        const response = await axios.get(`${loggedinAPI}?sid=${localStorage.getItem('sid')}&usr=${localStorage.getItem('usr')}&loggedin=${localStorage.getItem('loggedin')}`,
         { withCredentials: true });
        
        if (response.data[4] == 'true') {
          // User is logged in
          flag = false
          if (to.path === '/login') {
            return from.path;
          } else {
            return true;
          }
        } else {
          flag = false;
          if (to.path !== '/login') {
            return '/login';
          } else {
            return true;
          }
        }
      } catch (error) {
        flag = true;
        return '/500';
      }
    }
  }
};

router.beforeEach(async (to, from, next) => {
  const result = await check_function(to, from);
  if (result === true && flag == false) {
    next()
  }
  else {
    next(result);
  }
});
// Export router instance
export default router;
