import { useState } from "react"
import axios from "axios"
import { data } from "react-router-dom";

export default function Search(){
    const [location, setLocation] = useState("");
    const [places, setPlaces] = useState([])

    const handleSumit = async () => {
        console.log(location);
        const response = await axios.post("http://localhost:3000/search", {
           location
        });


        if(response.data.status == 200){
            console.log(response.data.places);
            setPlaces(response.data.places);
        }else{
            console.log("Error from backend");
        }
    }

    return <div>
        {/* {places} */}

        <input value={location} onChange={(e) => {
            setLocation(e.target.value);
        }}></input>
        <button onClick={handleSumit}>Search</button>

        {
            places.map((place, index) => (
                <div  key={index}>
                    <div> {place.displayName.text}</div>
                    <div> {place.internationalPhoneNumber}</div>
                    <div> {place.message}</div>
                    <button onClick={async () => {
                        const resp = await axios.post("http://localhost:3000/send-message", {
                            phone : place.internationalPhoneNumber,
                            message : place.message
                        })
                        console.log(resp);
                        alert(`message sent to ${place.displayName.text}`);
                    }}>Send Message</button>
                </div>
            ))
        }
        { places.length > 0 && 
            <div> 
                <button onClick={ async () => {
                    places.map(async (place, index) => {
                         await axios.post("http://localhost:3000/send-message", {
                            phone : place.internationalPhoneNumber,
                            message : place.message
                        })

                        alert(`message sent to ${place.displayName.text}`);
                    })
                }}> Send all </button>
            </div> 
        }
    </div>
}