# Use the official Node.js 16 as a parent image
FROM node:18

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy the package.json file and package-lock.json file
COPY package*.json ./

# Install dependencies, including 'nodemon' globally
RUN npm install
RUN npm install -g nodemon

# Copy the rest of your application's code
COPY . .

# Make port 80 available to the world outside this container
EXPOSE 4090

# Define the command to run your app using CMD which defines your runtime
# Using 'nodemon' instead of 'npm start' directly for automatic reloading
CMD ["nodemon", "./bin/www"]
