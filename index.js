// ======================================
// IMPORT REQUIRED PACKAGES
// ======================================


// Import Express framework
import express from "express";

// Import Axios for API requests
import axios from "axios";

// Import dotenv for environment variables
import dotenv from "dotenv";



// ======================================
// CONFIGURATION
// ======================================


// Load variables from .env file
dotenv.config();


// Create Express application
const app = express();


// Use Render/hosting port OR local port 3000
const port = process.env.PORT || 3000;



// ======================================
// MIDDLEWARE
// ======================================


// Serve static files like CSS
// Example: public/style.css
app.use(express.static("public"));


// Read data coming from HTML forms
app.use(express.urlencoded({ extended: true }));


// Set EJS as template engine
app.set("view engine", "ejs");



// ======================================
// HOME ROUTE
// ======================================


// When user visits homepage "/"
app.get("/", (req, res) => {

    // Render index.ejs
    res.render("index");
});



// ======================================
// FORM SUBMISSION ROUTE
// ======================================


// Handle form submission
app.post("/check", async (req, res) => {

    // Get user input from form
    const { name, lat, lng, category } = req.body;


    // Debugging (optional)
    console.log(req.body);

    try {

        // ======================================
        // FETCH JOKE DATA
        // ======================================


        // Send GET request to JokeAPI
        const jokeRes = await axios.get(
            `https://v2.jokeapi.dev/joke/${category}`
        );


        // Variable to store final joke
        let joke;


        // Check if joke is single-line
        if (jokeRes.data.type === "single") {

            // Store single-line joke
            joke = jokeRes.data.joke;

        } else {

            // Store two-part joke
            joke =
                jokeRes.data.setup +
                " - " +
                jokeRes.data.delivery;
        }



        // ======================================
        // FETCH UV DATA
        // ======================================


        // Send GET request to OpenUV API
        const uvRes = await axios.get(

            // Dynamic API URL
            `https://api.openuv.io/api/v1/uv?lat=${lat}&lng=${lng}`,

            {
                // Send API key in request headers
                headers: {
                    "x-access-token": process.env.UV_API_KEY
                }
            }
        );


        // Extract UV index value
        const uvIndex = uvRes.data.result.uv;



        // ======================================
        // UV LEVEL LOGIC
        // ======================================


        // Variables for advice, color and emoji
        let advice;
        let bgColor;
        let emoji;



        // LOW UV
        if (uvIndex < 3) {

            advice = "Low UV. Sunscreen optional.";

            bgColor = "#74b9ff"; // blue

            emoji = "🌤️";
        }


        // MODERATE UV
        else if (uvIndex < 6) {

            advice = "Moderate UV. Wear sunscreen.";

            bgColor = "#55efc4"; // green

            emoji = "😎";
        }


        // HIGH UV
        else if (uvIndex < 8) {

            advice = "High UV. Definitely use sunscreen.";

            bgColor = "#fdcb6e"; // orange

            emoji = "☀️";
        }


        // EXTREME UV
        else {

            advice = "Extreme UV! Avoid direct sunlight.";

            bgColor = "#ff7675"; // red

            emoji = "🔥";
        }



        // ======================================
        // SEND DATA TO RESULT PAGE
        // ======================================


        res.render("result", {

            // User name
            name,

            // Joke text
            joke,

            // UV index
            uvIndex,

            // UV safety advice
            advice,

            // Background color based on UV
            bgColor,

            // Emoji based on UV level
            emoji
        });

    }



    // ======================================
    // ERROR HANDLING
    // ======================================


    catch (error) {

        // Print error message in terminal
        console.log(error.message);

        // Print API error details
        console.log(error.response?.data);

        // Send error to browser
        res.send("Error in fetching your data");
    }
});



// ======================================
// START SERVER
// ======================================


// Start Express server
app.listen(port, () => {

    console.log(`Server running on port ${port}`);
});