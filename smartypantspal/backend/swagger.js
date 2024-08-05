const { password } = require("./src/config/DBconfig");

const swaggerAutogen = require("C:/Users/user/node_modules/swagger-autogen")();

const doc = {
  info: {
    title: 'My API',
    description: 'Description'
  },
  host: 'localhost:3000',
  definitions: {
    loginResponse: {
      message: '成功',
      username: '',
      session: {
        cookie: {
          originalMaxAge: 12000000,
          expires: "2024-08-01T12:17:52.805Z",
          httpOnly: false,
          path: "/",
          sameSite: "lax"
        },
        loggedin: true, 
        username: '',
        authInfo: {
              name: "7113056119",
              isboss: false
        }
      },
      sessionID: ''
    }
  }
  
};

const outputFile = './swagger-output.json';
const routes = ['./app.js'];

/* NOTE: If you are using the express Router, you must pass in the 'routes' only the 
root file where the route starts, such as index.js, app.js, routes.js, etc ... */

swaggerAutogen(outputFile, routes, doc);