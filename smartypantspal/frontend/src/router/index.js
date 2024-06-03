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
let sid = localStorage.getItem('sid') || '';
let usr = localStorage.getItem('usr') || '';
// let localStorage_loggedin = localStorage.getItem('loggedin') || false;

// Define check function for authentication before route navigation
const check_function = async (to, from, next) => {

  if (flag) {
    return true;
  } else {
    if (to.path === '/500') {
      return from.path
    } else {
      try {
        // console.log({
        //   'to.query.sid':to.query.sid,
        //   'from.query.sid':from.query.sid,
        //   sid: sid
        // })
        if (from.path === '/login') {
          sid = localStorage.getItem('sid')
          usr = localStorage.getItem('usr')
          // sid = to.query.sid
          // usr = to.query.usr
          // localStorage.setItem('sid', sid);
          // console.log(localStorage.getItem('sid'))
          // localStorage.setItem('usr', usr);
          // console.log(localStorage.getItem('usr'))
        }
        else if (from.path !== '/login' && (sid !== to.query.sid || usr !== to.query.usr) && (sid && usr)) {
          // console.log({
          //   sid:sid,
          //   "to.query.sid":to.query.sid,
          //   usr:usr,
          //   "to.query.usr":to.query.usr
          // })
          // to.query.sid = sid
          // to.query.usr = usr
          // console.log({
          //   sid:sid,
          //   "to.query.sid":to.query.sid,
          //   usr:usr,
          //   "to.query.usr":to.query.usr
          // })
        }
        console.log("loggined:", localStorage.getItem('loggedin'))
        // Send a GET request with credentials to check user login status
        const response = await axios.get(`${loggedinAPI}?sid=${sid}&usr=${usr}&loggedin=${localStorage.getItem('loggedin')}`,
         { withCredentials: true });
        
        if (response.data[4] == true) {
          // User is logged in
          // console.log(response)
          flag = false
          // console.log('response.data[4] == true')
          // console.log({
          //   sid: sid,
          //   'response.data[0]': response.data[0],
          // })
          if (sid == '') {
            // console.log("--sid = ''--")
            // console.log({
            //   sid: sid,
            //   'response.data[0]': response.data[0],
            // })
            sid = btoa(response.data[0]); // 儲存 sid
            localStorage.setItem('sid', sid);
            // console.log("--sid = response.data[0]--")
            // console.log({
            //   sid: sid
            // })
          }
          if (usr == '') {
            usr = btoa(response.data[2]); // 儲存 usr
            localStorage.setItem('usr', usr);
          }
          if (to.path === '/login') {
            return from.path;
          } else {
            return true;
          }
        } else {
          flag = false;
          if (to.path !== '/login') {
            sid = ''
            usr = ''
            return '/login';
          } else {
            return true;
          }
        }
      } catch (error) {
        console.error(error);
        flag = true;
        return '/500';
      }
    }
  }
};

router.beforeEach(async (to, from, next) => {
  const result = await check_function(to, from);
  // console.log('localStorage_loggedin:',localStorage_loggedin)
  if (result === true && flag == false) {
    if (to.path !== '/login' && (!to.query.sid || !to.query.usr) && (sid && usr)) {
      // console.log({
      //   "to.path":to.path,
      //   '!to.query.sid':!to.query.sid,
      //   sid:sid
      // })
      // console.log({flag:flag})
      // next({ path: to.path, query: { ...to.query, sid: sid, usr: usr } });
      next()
    } else {
      // console.log({
      //   "to.path":to.path,
      //   '!to.query.sid':!to.query.sid,
      //   sid:sid
      // })
      // console.log({flag:flag})
      next();
    }
  }
  // else if(result === true && flag == true){
  //   sid = ''
  //   console.log({flag:flag})
  //   next();
  // } 
  else {
    // sid = '';
    // usr = '';
    next(result);
  }
});
// Export router instance
export default router;
