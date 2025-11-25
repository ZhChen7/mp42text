FROM node:18-alpine

# 安装 FFmpeg
RUN apk add --no-cache ffmpeg

WORKDIR /app

# 复制 package.json
COPY package.json package-lock.json* ./

# 安装依赖
RUN npm ci --only=production

# 复制应用代码
COPY backend ./backend
COPY frontend ./frontend
COPY .env* ./

# 创建临时目录
RUN mkdir -p temp

# 暴露端口
EXPOSE 3000

# 启动应用
CMD ["node", "backend/src/server.js"]
