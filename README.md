# Panorama drone

> Panorama stitching and path generation system with web interface

Stack: React, Vite, Bootstrap 5, Docker, Docker Compose, Git, Axios, React Query, Leaflet, Socket.IO client


## frontend

```bash
cd frontend
npm install
```

# project structure

```text
project/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   ├── nginx.conf
│   ├── vite.config.js
│   └── package.json
├── docker-compose.yml
├── .gitignore
└── README.md
```
# development

from the project root:

```bash
docker compose up --build
```

to stop

```bash
docker compose down
```

If changed package.json:

```bash
docker compose up --build
```

# Production build

```bash
docker build -t drone_frontend_prod ./frontend
docker run -p 8080:80 drone_frontend_prod
```

# additional libs

* axios — REST API
* react-query — кеширование запросов
* socket.io-client — телеметрия/стриминг/события
* leaflet/react-leaflet — карта и GPS точки
* bootstrap — UI




Формат для прямоугольника по которому строится план полета
```json
flightArea = {
  northEast: {
    lat: 40.178,
    lng: 44.504,
  },

  southWest: {
    lat: 40.176,
    lng: 44.501,
  },
}
```

