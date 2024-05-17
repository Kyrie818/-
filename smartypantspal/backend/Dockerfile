# Use the Node.js version 18 environment
FROM node:18
# Set the working directory to /usr/src/app
WORKDIR /usr/src/app
# Copy any JSON files in the local root directory that start with "package" to the working directory
COPY package*.json ./
# Run npm install to install the necessary packages
RUN npm install
# Install nodemon globally to automatically restart the node application when file changes in the directory are detected
RUN npm install -g nodemon
# Copy all the local files to the working directory
COPY . .
# Expose port 4090 to allow external access to this port
EXPOSE 4090
# Start the application with nodemon, specifying the entry point file
CMD ["nodemon", "./bin/www"]`