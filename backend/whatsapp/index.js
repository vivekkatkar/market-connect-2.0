import makeWASocket, {
    useMultiFileAuthState,
    fetchLatestBaileysVersion,
    DisconnectReason
} from "@whiskeysockets/baileys";

import QRCode from "qrcode";

let sock;
let latestQR = null;
let connectionReadyResolve;
let connectionReady = new Promise((resolve) => {
    connectionReadyResolve = resolve;
});

export async function startWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState("auth_info");
    const { version } = await fetchLatestBaileysVersion();

    sock = makeWASocket({
        version,
        auth: state
    });

    sock.ev.on("connection.update", async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            latestQR = await QRCode.toDataURL(qr);
            console.log("QR ready at http://localhost:3000/qr");
        }

        if (connection === "open") {
            console.log("✅ WhatsApp Connected");
            connectionReadyResolve();
        }

        if (connection === "close") {
            const shouldReconnect =
                lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;

            console.log("Connection closed. Reconnecting:", shouldReconnect);

            if (shouldReconnect) startWhatsApp();
        }
    });

    sock.ev.on("creds.update", saveCreds);
}

export function getQR() {
    return latestQR;
}

export async function waitForConnection() {
    return connectionReady;
}

export function getSocket() {
    return sock;
}