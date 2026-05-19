# preinstallation

## Windows 10

* Docker Desktop
* Git
* Node.js LTS

In Docker Desktop:

* Settings -> General -> enable `Use WSL 2 based engine`
* Settings -> Resources -> WSL Integration -> enable Ubuntu

checking:

```bash
node -v
npm -v
git --version
docker --version
docker compose version
```

## Linux

```bash
sudo apt update
sudo apt install -y git docker.io docker-compose-plugin
```

Node.js:

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
```

Docker:

```bash
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker $USER
```

checking:

```bash
docker --version
docker compose version
node -v
npm -v
```


