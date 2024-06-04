docker-compose build

docker tag vue-nginx-frontend yoruneko0901/vue:v24.06.04
docker tag nodemon-backend yoruneko0901/nodemon:v24.06.04

docker login

docker-compose push --verbose

