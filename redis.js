const redis = require("redis");

const redisClient = redis.createClient({
  url: "redis://redis:6379",
});

redisClient
  .connect()
  .then(() => console.log("Redis bağlantısı başarılı (redis.js)"))
  .catch((err) => console.error("Redis bağlantı hatası (redis.js):", err));

module.exports = redisClient;
