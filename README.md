# Lesson 4 Vocabulary Hunt

LAN-based real-time vocabulary hunt for Japanese Lesson 4.

## Run

```bash
source "$HOME/.nvm/nvm.sh"
npm install
npm run dev
```

Open:

- Host: `http://<server-ip>:3000/host` after production build, or `http://<server-ip>:5173/host` in dev
- Display: `http://<server-ip>:3000/display` or dev port `5173`
- Team: `http://<server-ip>:3000/team` or dev port `5173`

For a single production server:

```bash
source "$HOME/.nvm/nvm.sh"
npm run build
npm start
```

The vocabulary is fixed in `server/src/data/lesson4Vocabulary.ts`. There is no upload, CSV, Excel, or editing flow.

## Team Powerups

Each team starts every game with:

- `Cỏ lúa bằng nhau`: 1 use. Pauses the game for 5 seconds, shows a large announcement, then shuffles the shared board for every device.
- `Tổ tiên mách bảo`: 3 uses. Shows a large announcement and asks the server to claim the current correct answer for that team if the round is still active.

## Phone Access From WSL2

The server listens on `0.0.0.0`, but WSL2 often sits behind Windows NAT. If the host computer can open the game and phones on the same Wi-Fi cannot, forward the Windows Wi-Fi port to the WSL IP from an Administrator PowerShell.

In WSL, get the WSL IP:

```bash
hostname -I
```

In Windows PowerShell as Administrator, replace `<wsl-ip>` with that address:

```powershell
netsh interface portproxy add v4tov4 listenaddress=0.0.0.0 listenport=3000 connectaddress=<wsl-ip> connectport=3000
netsh advfirewall firewall add rule name="Vocabulary Hunt 3000" dir=in action=allow protocol=TCP localport=3000
```

Then phones should use the Windows host Wi-Fi IP:

```text
http://<windows-wifi-ip>:3000/team
```

To make the host/display QR code use the Windows Wi-Fi IP even when you open the host page from localhost, start with:

```bash
PUBLIC_URL=http://<windows-wifi-ip>:3000 npm start
```

Or open the host screen directly with the Windows Wi-Fi IP:

```text
http://<windows-wifi-ip>:3000/host
```

For dev mode, repeat the same idea with port `5173`.
