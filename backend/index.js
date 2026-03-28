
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


// In-memory array to store searched places
const placesMemory = [];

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


// Search endpoint: only search and store, do not return all places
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
        // Store in memory
        placesMemory.push(...updatedPlaces);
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

// Delete selected places by phone numbers
app.delete("/places", (req, res) => {
    const { phones } = req.body;
    if (!Array.isArray(phones)) {
        return res.status(400).json({ status: 400, error: "phones must be an array" });
    }
    let deleted = 0;
    for (const phone of phones) {
        const idx = placesMemory.findIndex(p => p.internationalPhoneNumber === phone);
        if (idx !== -1) {
            placesMemory.splice(idx, 1);
            deleted++;
        }
    }
    res.json({ status: 200, deleted });
});

// Endpoint to get all searched places
app.get("/places", (req, res) => {
    res.json({
        status: 200,
        places: placesMemory
    });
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