const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const EMAIL = "manan0647.be23@chitkara.edu.in";
const GEMINI_KEY = process.env.GEMINI_KEY || "YOUR_GEMINI_API_KEY";

/* -------- HELPER FUNCTIONS -------- */

function fibonacci(n) {
    if (n < 0) throw new Error("Number must be non-negative");
    let res = [];
    let a = 0, b = 1;
    for (let i = 0; i < n; i++) {
        res.push(a);
        [a, b] = [b, a + b];
    }
    return res;
}

function isPrime(n) {
    if (n < 2) return false;
    for (let i = 2; i * i <= n; i++)
        if (n % i === 0) return false;
    return true;
}

function primes(arr) {
    if (!Array.isArray(arr) || arr.length === 0)
        throw new Error("Array must not be empty");
    return arr.filter(isPrime);
}

function gcd(a, b) {
    return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

function hcf(arr) {
    if (!Array.isArray(arr) || arr.length === 0)
        throw new Error("Array must not be empty");
    return arr.reduce((a, b) => gcd(a, b));
}

function lcm(arr) {
    if (!Array.isArray(arr) || arr.length === 0)
        throw new Error("Array must not be empty");
    return arr.reduce((a, b) => Math.abs(a * b) / gcd(a, b));
}

/* -------- AI SERVICE -------- */

async function askAI(question) {
    const prompt = question + ". Answer in ONE word only.";

    const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`,
        {
            contents: [
                {
                    parts: [{ text: prompt }]
                }
            ]
        }
    );

    const text = response.data.candidates[0].content.parts[0].text;
    return text.replace(/[^A-Za-z]/g, "");
}


/* -------- ROUTES -------- */

app.get("/health", (req, res) => {
    res.status(200).json({
        is_success: true,
        official_email: EMAIL
    });
});

app.post("/bfhl", async (req, res) => {
    try {
        const body = req.body;

        if (Object.keys(body).length !== 1)
            throw new Error("Exactly one key required");

        if (body.fibonacci !== undefined)
            return res.json({ is_success: true, official_email: EMAIL, data: fibonacci(body.fibonacci) });

        if (body.prime !== undefined)
            return res.json({ is_success: true, official_email: EMAIL, data: primes(body.prime) });

        if (body.hcf !== undefined)
            return res.json({ is_success: true, official_email: EMAIL, data: hcf(body.hcf) });

        if (body.lcm !== undefined)
            return res.json({ is_success: true, official_email: EMAIL, data: lcm(body.lcm) });

        if (body.AI !== undefined) {
            const answer = await askAI(body.AI);
            return res.json({ is_success: true, official_email: EMAIL, data: answer });
        }

        throw new Error("Invalid key");

    } catch (err) {
        res.status(400).json({
            is_success: false,
            official_email: EMAIL,
            data: err.message
        });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on port", PORT));
