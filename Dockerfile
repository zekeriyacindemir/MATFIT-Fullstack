# Temel imaj
FROM node:20

# Çalışma dizini oluştur
WORKDIR /app

# package.json ve package-lock.json'u kopyala
COPY package*.json ./

# Bağımlılıkları yükle
RUN npm install

# Tüm dosyaları kopyala
COPY . .

# Uygulamanın dinleyeceği portu belirt
EXPOSE 5000

# Uygulamayı başlat
CMD ["npm", "start"] 