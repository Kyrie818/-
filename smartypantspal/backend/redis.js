const RedisStore = require("connect-redis").default
const redis = require('redis');
let redisClient = redis.createClient({
    url: 'redis://redis:6379',
    // url: 'redis://127.0.0.1:6379',
    host: 'redis', // Docker Compose service name
    port: 6379
});
redisClient.on('error', (err) => {
    console.error('Redis error:', err);
});
redisClient.on('connect', () => {
    console.log('Connected to Redis');
});
redisClient.connect().catch(console.error);
async function testRedisClient(key, value) {
try {
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
    await redisClient.set(key, stringValue);
    const reply = await redisClient.get(key);
    console.log('Redis get reply:', reply);
} catch (err) {
    console.error('Redis operation error:', err);
}
}
testRedisClient('async_testKey103984576', 'async_testValue103984576');


async function useRedisClient(key, value) {
    try {
        const stringKey = typeof key === 'string' ? key : JSON.stringify(key);
        console.log('Redis input KEY:', stringKey);
        const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
        console.log('Redis input Value:', stringValue);
        await redisClient.set(stringKey, stringValue);
        const reply = await redisClient.get(stringKey);
        console.log('Redis get reply:', reply);
    } catch (err) {
        console.error('Redis operation error:', err);
    }
}
module.exports = {RedisStore,useRedisClient, redisClient};