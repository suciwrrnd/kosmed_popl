# Tahap 1: Build aplikasi menggunakan Node.js
FROM node:20-alpine AS build

# Menentukan folder kerja di dalam container
WORKDIR /app

# Menyalin file package untuk menginstal dependency
COPY frontend/package.json frontend/package-lock.json ./

# Menginstal semua dependency aplikasi
RUN npm install

# Menyalin seluruh kode frontend ke dalam container
COPY frontend/ ./

# Melakukan build aplikasi
RUN npm run build


# Tahap 2: Menjalankan aplikasi menggunakan Nginx
FROM nginx:alpine

# Menyalin hasil build ke folder Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Membuka port 80 untuk aplikasi
EXPOSE 80

# Menjalankan Nginx sebagai web server
CMD ["nginx", "-g", "daemon off;"]



# Jadi, di Dockerfile kami menggunakan dua tahap. 
# Tahap pertama adalah proses build menggunakan Node.js. Di tahap ini kami meng-install semua dependency
#  yang dibutuhkan aplikasi, kemudian aplikasi di-build menggunakan `npm run build`.

# Setelah proses build selesai, hasil build tersebut disalin ke tahap kedua, yaitu menggunakan Nginx. 
# Nginx digunakan untuk menjalankan hasil build aplikasi sebagai web server. Jadi, Node.js digunakan untuk
#  proses build, sedangkan Nginx digunakan untuk menjalankan aplikasi pada tahap production.
