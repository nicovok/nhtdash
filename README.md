# nhtdash

requires debian with a desktop session set to log in automatically, and firefox (`sudo apt install firefox-esr`).
run the following as the kiosk user rather than as root:

```bash
gh release download --repo nicovok/nhtdash --pattern 'nhtdash-linux-x64.tar.gz'
mkdir -p ~/nhtdash && tar -xzf nhtdash-linux-x64.tar.gz -C ~/nhtdash && cd ~/nhtdash
./run-service.sh
./install-autostart.sh
```
