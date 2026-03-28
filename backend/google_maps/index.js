
import axios from "axios";
import dotenv from "dotenv";

dotenv.config()

const apikey = process.env.MAPS_API_KEY;
const places_api_url = "https://places.googleapis.com/v1/places:searchNearby";
const geocoding_api_url = "https://maps.googleapis.com/maps/api/geocode/json";

export async function call_places_api(lat, lng){
    // console.log("api key : " , apikey);

    const result = await axios.post(places_api_url, 
        {
            "maxResultCount" : 5,
            "includedTypes" : ["restaurant"],
            "excludedTypes": [],
            "locationRestriction": {
                "circle": {
                "center": {
                    "latitude": lat,
                    "longitude": lng},
                "radius": 500.0
                }
            }
        }, 
        {
            headers :{
                "Content-Type": "application/json",
                "X-Goog-Api-Key" : apikey,
                "X-Goog-FieldMask" : ["places.displayName", "places.types" , "places.formattedAddress", "places.websiteUri", "places.businessStatus","places.openingDate", "places.internationalPhoneNumber",
"places.nationalPhoneNumber"]
            }
        });

    const places = result.data.places;
    
    // console.log(places);
    places.forEach(place => {
        console.log(place)
    });

    return places;
}

export async function call_geocoding_api(address){
    const url = geocoding_api_url + "?" + "address=" + address + "&" + "key="+ apikey;
    console.log(url);
    const result = await axios.get(url);

    const data = result.data;
    
    const geo = data.results[0].geometry;

    const lat = geo.location.lat;
    const lng = geo.location.lng;

    console.log(lat);
    console.log(lng);
    return {lat, lng};
}

// call_places_api();
// call_geocoding_api();