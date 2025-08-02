{\rtf1\ansi\ansicpg1252\cocoartf2639
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\paperw11900\paperh16840\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx566\tx1133\tx1700\tx2267\tx2834\tx3401\tx3968\tx4535\tx5102\tx5669\tx6236\tx6803\pardirnatural\partightenfactor0

\f0\fs24 \cf0 // server.js\
\
// Import necessary Node.js modules\
const express = require('express');\
const bodyParser = require('body-parser');\
const fs = require('fs');\
const path = require('path');\
\
const app = express();\
const port = process.env.PORT || 3000;\
\
// Middleware to parse JSON data from incoming requests\
app.use(bodyParser.json());\
// Serve the static HTML file and other assets from the current directory\
app.use(express.static(__dirname));\
\
// Directory where user save files will be stored\
const savesDir = path.join(__dirname, 'saves');\
\
// Create the 'saves' directory if it doesn't exist\
if (!fs.existsSync(savesDir)) \{\
    fs.mkdirSync(savesDir);\
\}\
\
// Helper function to get the file path for a given user ID\
const getFilePath = (userId) => \{\
    // Sanitize the user ID to prevent path traversal attacks\
    const sanitizedUserId = userId.replace(/[^a-zA-Z0-9]/g, '');\
    return path.join(savesDir, `$\{sanitizedUserId\}.json`);\
\};\
\
// --- API Endpoint to Save Progress ---\
app.post('/save-progress', (req, res) => \{\
    const \{ userId, ore \} = req.body;\
\
    if (!userId || typeof ore === 'undefined') \{\
        return res.status(400).json(\{ error: 'Missing userId or ore' \});\
    \}\
\
    const filePath = getFilePath(userId);\
    const dataToSave = \{ userId, ore \};\
\
    // Use fs.writeFile to asynchronously save the data to the file\
    fs.writeFile(filePath, JSON.stringify(dataToSave, null, 2), 'utf8', (err) => \{\
        if (err) \{\
            console.error('Error saving progress:', err);\
            return res.status(500).json(\{ error: 'Failed to save progress' \});\
        \}\
        res.status(200).json(\{ message: 'Progress saved successfully!' \});\
    \});\
\});\
\
// --- API Endpoint to Load Progress ---\
app.post('/load-progress', (req, res) => \{\
    const \{ userId \} = req.body;\
\
    if (!userId) \{\
        return res.status(400).json(\{ error: 'Missing userId' \});\
    \}\
\
    const filePath = getFilePath(userId);\
\
    // Use fs.readFile to asynchronously load the data from the file\
    fs.readFile(filePath, 'utf8', (err, data) => \{\
        if (err) \{\
            // If the file doesn't exist, return a default state\
            if (err.code === 'ENOENT') \{\
                return res.status(404).json(\{ error: 'No saved progress found for this ID.' \});\
            \}\
            console.error('Error loading progress:', err);\
            return res.status(500).json(\{ error: 'Failed to load progress' \});\
        \}\
        \
        try \{\
            const progress = JSON.parse(data);\
            res.status(200).json(progress);\
        \} catch (parseErr) \{\
            console.error('Error parsing saved data:', parseErr);\
            res.status(500).json(\{ error: 'Corrupted save file.' \});\
        \}\
    \});\
\});\
\
// Start the server\
app.listen(port, () => \{\
    console.log(`Server listening at http://localhost:$\{port\}`);\
\});\
}