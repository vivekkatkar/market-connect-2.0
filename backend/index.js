import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import {call_geocoding_api, call_places_api} from "./external_api/api_utils.js"

dotenv.config();

const port = process.env.PORT;

const app = express()
app.use(express.json())
app.use(cors())

app.get("/health", (req, res) => {
    res.json({
        "status" : 200,
        "message" : "server is running"
    });
})

app.post("/search", async (req, res) => {
    const data = req.body;

    console.log(data);
    
    const loc = data.location;
    console.log("Location : ",loc);

    const {lat, lng} = await call_geocoding_api(loc);

    console.log(lat, lng);

    const places = await call_places_api(lat, lng);
    
    

    res.json({
        "status" : 200, 
        "places" : places
    })
});

app.listen(port, () =>{
    console.log(`Server is running on ${port}`)
})