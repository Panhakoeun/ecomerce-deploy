# Deployment Guide for MobaXterm

This project has:

- `frontend`: React + Vite static site
- `backend`: Node.js + Express API
- MongoDB database

MobaXterm is just the SSH client. The real deployment happens on your Linux server after you connect to it from MobaXterm.

## 1. Server requirements

Install these on the Linux server:

- Node.js 20 or newer
- npm
- MongoDB, or a MongoDB Atlas connection string
- Nginx
- PM2

Example for Ubuntu:

```bash
sudo apt update
sudo apt install -y nginx
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

If you want local MongoDB on the server, install and start it too. If you already use MongoDB Atlas, you only need the Atlas URI.

## 2. Upload the project with MobaXterm

Connect to your server with SSH in MobaXterm, then upload the project folder to a path such as:

```bash
/var/www/deploy-rest-api
```

You can use the left-side SFTP panel in MobaXterm to drag the project folder to the server.

## 3. Prepare the backend

Go to the backend folder:

```bash
cd /var/www/deploy-rest-api/backend
```

Install dependencies:

```bash
npm install
```

Create the environment file:

```bash
cp .env.example .env
nano .env
```

Set real values:

```env
PORT=3000
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=your-strong-random-secret
```

Start the API with PM2:

```bash
pm2 start src/index.js --name deploy-api
pm2 save
pm2 startup
```

Check that it works:

```bash
curl http://127.0.0.1:3000/
```

You should get a JSON response saying the API is running.

## 4. Prepare the frontend

Go to the frontend folder:

```bash
cd /var/www/deploy-rest-api/frontend
```

Install dependencies:

```bash
npm install
```

Create the production env file:

```bash
cp .env.production.example .env.production
```

This project now defaults to:

```env
VITE_API_BASE_URL=/api
```

Build the frontend:

```bash
npm run build
```

The production files will be created in:

```bash
frontend/dist
```

## 5. Configure Nginx

Create an Nginx site config:

```bash
sudo nano /etc/nginx/sites-available/deploy-rest-api
```

Use this config and replace `YOUR_DOMAIN_OR_IP` if needed:

```nginx
server {
    listen 80;
    server_name YOUR_DOMAIN_OR_IP;

    root /var/www/deploy-rest-api/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/deploy-rest-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 6. Open the firewall

If UFW is enabled:

```bash
sudo ufw allow 'Nginx Full'
sudo ufw reload
```

## 7. Optional: add HTTPS

If you have a domain, install Certbot:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

## 8. Update the app later

When you upload new code:

```bash
cd /var/www/deploy-rest-api/backend
npm install
pm2 restart deploy-api

cd /var/www/deploy-rest-api/frontend
npm install
npm run build
sudo systemctl reload nginx
```

## Important note about this project

Before this change, the frontend was calling `http://localhost:3000` directly. That would fail in production for remote users. It now supports `VITE_API_BASE_URL` and works correctly with the Nginx `/api` proxy setup above.
