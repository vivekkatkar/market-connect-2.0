import { startWhatsApp, waitForConnection, getSocket } from "./index.js";

function formatPhoneNumber(number) {
    number = number.toString().replace(/[^0-9]/g, "");

    if (number.startsWith("00")) number = number.slice(2);
    if (number.startsWith("0")) number = number.slice(1);
    if (!number.startsWith("91")) number = "91" + number;

    return number + "@s.whatsapp.net";
}

export async function sendMsg(phone, message) {
    const sock = getSocket();
    const jid = formatPhoneNumber(phone);

    console.log("Sending message to:", jid);

    await sock.sendMessage(jid, { text: message });

    console.log("✅ Message sent");
}