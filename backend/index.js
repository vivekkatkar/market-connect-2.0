import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { call_geocoding_api, call_places_api } from "./google_maps/index.js";
import { call_gemini } from "./gemini_ai/index.js";
import { sendMsg } from "./whatsapp/sendMessage.js";
import { startWhatsApp, getQR } from "./whatsapp/index.js";

dotenv.config();

const port = process.env.PORT || 3000;

const app = express();
app.use(express.json());
app.use(cors());

// Start WhatsApp (do not wait here)
startWhatsApp();

app.get("/health", (req, res) => {
    res.json({
        status: 200,
        message: "server is running"
    });
});

// Route to show QR
app.get("/qr", (req, res) => {
    const qr = getQR();
    if (!qr) return res.send("QR not generated yet");
    res.send(`<img src="${qr}" />`);
});

app.post("/search", async (req, res) => {
    try {
        const loc = req.body.location;

        const { lat, lng } = await call_geocoding_api(loc);
        const places = await call_places_api(lat, lng);
        const messagesText = await call_gemini(places);

        const messages = JSON.parse(messagesText);

        const updatedPlaces = places.map((place, index) => ({
            ...place,
            message: messages[index]
        }));

        // Send messages sequentially (safe)
        /*
        for (const place of updatedPlaces) {
            if (place.internationalPhoneNumber) {
                await sendMsg(place.internationalPhoneNumber, place.message);
            }
        }
        */

        res.json({
            status: 200,
            places: updatedPlaces
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: 500,
            error: err.message
        });
    }
});

app.post("/send-message", async (req, res) => {
    try {
        const { phone, message } = req.body;

        console.log("Send message request for:", phone, message);

        await sendMsg(phone, message);

        res.json({
            status: 200,
            message: "Message sent"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            status: 500,
            error: err.message
        });
    }
});

app.listen(port, () => {
    console.log(`Server is running on ${port}`);
    console.log(`Scan QR at http://localhost:${port}/qr`);
});