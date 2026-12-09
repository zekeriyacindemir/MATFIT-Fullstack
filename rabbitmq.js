const amqp = require("amqplib");

class RabbitMQService {
  constructor() {
    this.connection = null;
    this.channel = null;
    this.queueName = "user_registrations";
  }

  async connect() {
    // Bağlantı adresi (kullanıcı adı ve şifreyle) sadece .env dosyasından gelir
    if (!process.env.RABBITMQ_URL) {
      console.error("RabbitMQ bağlantı hatası: .env dosyasında RABBITMQ_URL yok");
      return;
    }
    try {
      this.connection = await amqp.connect(process.env.RABBITMQ_URL);
      // Bağlantı koparsa bir sonraki istekte yeniden bağlanılsın
      this.connection.on("close", () => {
        this.connection = null;
        this.channel = null;
      });
      this.connection.on("error", (e) =>
        console.error("RabbitMQ bağlantı hatası:", e.message)
      );
      this.channel = await this.connection.createChannel();
      await this.channel.assertQueue(this.queueName, { durable: true });
      console.log("RabbitMQ bağlantısı başarılı");
    } catch (error) {
      console.error("RabbitMQ bağlantı hatası:", error);
    }
  }

  async sendMessage(message) {
    try {
      if (!this.channel) {
        await this.connect();
      }
      await this.channel.sendToQueue(
        this.queueName,
        Buffer.from(JSON.stringify(message))
      );
      console.log("Mesaj RabbitMQ'ya gönderildi:", message);
    } catch (error) {
      console.error("Mesaj gönderme hatası:", error);
    }
  }

  async getMessages() {
    try {
      if (!this.channel) {
        await this.connect();
      }
      const messages = [];
      let message;

      // Kuyruktaki tüm mesajları oku
      while (
        (message = await this.channel.get(this.queueName, { noAck: true })) !==
        false
      ) {
        messages.push(JSON.parse(message.content.toString()));
      }

      return messages;
    } catch (error) {
      console.error("Mesaj alma hatası:", error);
      return [];
    }
  }

  async getMessageCount() {
    try {
      if (!this.channel) {
        await this.connect();
      }
      const queueInfo = await this.channel.checkQueue(this.queueName);
      return queueInfo.messageCount;
    } catch (error) {
      console.error("Mesaj sayısı alma hatası:", error);
      return 0;
    }
  }
}

const rabbitMQService = new RabbitMQService();
module.exports = rabbitMQService;
