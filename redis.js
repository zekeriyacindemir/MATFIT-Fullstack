const redis = require("redis");

// Docker içinde "redis", yerelde "localhost" kullanılabilsin diye .env'den okunur
const redisClient = redis.createClient({
  url: process.env.REDIS_URL || "redis://redis:6379",
});

redisClient.on("error", (err) =>
  console.error("Redis hatası:", err.message || err)
);

redisClient
  .connect()
  .then(() => console.log("Redis bağlantısı başarılı"))
  .catch((err) => console.error("Redis bağlantı hatası:", err.message || err));

module.exports = redisClient;
