require('dotenv').config({ path: __dirname + '/.env' });
const express = require('express');
const cors = require('cors');
const { GoogleGenAI, Type } = require('@google/genai');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10gb' }));
app.use(express.urlencoded({ limit: '10gb', extended: true }));

// Global error handling for debugging crashes
process.on('uncaughtException', (err) => {
    fs.appendFileSync('debug_upload.txt', `CRITICAL EXCEPTION: ${err.message}\nStack: ${err.stack}\n`);
    console.error('CRITICAL EXCEPTION:', err);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    fs.appendFileSync('debug_upload.txt', `UNHANDLED REJECTION: ${reason}\n`);
    console.error('UNHANDLED REJECTION:', reason);
});

// Initialize Gemini
const apiKey = process.env.API_KEY;
if (!apiKey) {
    console.warn("Warning: API_KEY is not set in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey });

// Initialize Database
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Could not connect to database', err);
    } else {
        console.log('Connected to SQLite database');
        initDb();
    }
});

function initDb() {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schema, (err) => {
        if (err) {
            console.error('Failed to initialize database schema', err);
        } else {
            console.log('Database schema initialized');
        }
    });
}

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        title: {
            type: Type.STRING,
            description: "A catchy, viral-style title for the highlight video (max 10 words)."
        },
        summary: {
            type: Type.STRING,
            description: "A brief, exciting summary of the highlight video (2-3 sentences)."
        },
        scenes: {
            type: Type.ARRAY,
            description: "A list of scenes for the highlight video.",
            items: {
                type: Type.OBJECT,
                properties: {
                    timestamp: {
                        type: Type.STRING,
                        description: "The time range for this scene, e.g., '0-5s'."
                    },
                    action: {
                        type: Type.STRING,
                        description: "A description of the gameplay action in this scene."
                    },
                    music: {
                        type: Type.STRING,
                        description: "A suggestion for the background music style or track, e.g., 'Intense electronic beat drop'."
                    },
                    effects: {
                        type: Type.STRING,
                        description: "Suggested visual effects or on-screen text, e.g., 'Slow-motion on kill, text: 'HEADSHOT''."
                    }
                },
                required: ["timestamp", "action", "music", "effects"]
            }
        }
    },
    required: ["title", "summary", "scenes"]
};

const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

app.post('/api/generate', upload.single('file'), async (req, res) => {
    try {
        const { prompt, mimeType } = req.body;
        let imageBase64 = req.body.imageBase64;
        let fileUri;

        if (req.file) {
            fs.writeFileSync('debug_upload.txt', `Start Upload:\nMime: ${req.file.mimetype}\nOriginal Path: ${req.file.path}\n`);

            let filePath = req.file.path;
            const mimeToExt = {
                'video/mp4': 'mp4',
                'video/webm': 'webm',
                'video/quicktime': 'mov',
                'image/jpeg': 'jpg',
                'image/png': 'png',
                'image/webp': 'webp'
            };
            const ext = mimeToExt[req.file.mimetype] || 'bin';
            const newPath = `${req.file.path}.${ext}`;
            fs.renameSync(req.file.path, newPath);
            filePath = newPath;

            fs.appendFileSync('debug_upload.txt', `Renamed to: ${filePath}\nExt: ${ext}\n`);

            try {
                const uploadResult = await ai.files.upload({
                    file: filePath,
                    mimeType: req.file.mimetype,
                });

                fs.appendFileSync('debug_upload.txt', `Upload Result Raw: ${JSON.stringify(uploadResult)}\n`);

                // Inspect response structure - HANDLE BOTH POTENTIAL STRUCTURES
                let file = uploadResult.file || uploadResult;

                if (!file || !file.name) {
                    // If still undefined, throw error but we have the log now
                    throw new Error(`Unexpected upload response structure: ${JSON.stringify(uploadResult)}`);
                }

                fs.appendFileSync('debug_upload.txt', `Upload Success: ${file.name}\n`);
                console.log('File uploaded to Gemini:', file.name);

                // Wait for processing to complete if it's a video
                while (file.state === 'PROCESSING') {
                    console.log('Processing file...');
                    await new Promise((resolve) => setTimeout(resolve, 2000));
                    file = await ai.files.get({ name: file.name });
                }

                if (file.state === 'FAILED') {
                    throw new Error('Video processing failed.');
                }

                fileUri = file.uri;
                fs.appendFileSync('debug_upload.txt', `Processing Complete: ${fileUri}\n`);
                console.log('File processing complete:', fileUri);

            } catch (uploadError) {
                const errorMsg = JSON.stringify(uploadError, Object.getOwnPropertyNames(uploadError));
                fs.appendFileSync('debug_upload.txt', `Upload Error: ${errorMsg}\n`);
                console.error("Gemini File Upload Error Full:", errorMsg);
                throw new Error("Failed to upload file to Gemini.");
            } finally {
                // Clean up local file
                const cleanupPath = (typeof filePath !== 'undefined') ? filePath : req.file.path;
                if (fs.existsSync(cleanupPath)) {
                    fs.unlink(cleanupPath, (err) => {
                        if (err) console.error('Failed to delete temp file:', err);
                    });
                }
            }
        }

        const parts = [];

        if (fileUri) {
            parts.push({
                fileData: {
                    mimeType: req.file.mimetype,
                    fileUri: fileUri
                }
            });
        } else if (imageBase64 && mimeType) {
            parts.push({
                inlineData: {
                    data: imageBase64,
                    mimeType: mimeType,
                },
            });
        } else {
            return res.status(400).json({ error: 'Image data (base64) or File is required.' });
        }

        const textPart = {
            text: `User wants to create a highlight video focusing on: "${prompt}".`,
        };
        parts.push(textPart);

        let response;
        const maxRetries = 3;
        let retryCount = 0;

        while (true) {
            try {
                response = await ai.models.generateContent({
                    model: 'gemini-2.0-flash',
                    contents: {
                        role: 'user',
                        parts: parts,
                    },
                    config: {
                        systemInstruction: `You are a professional video editor for a top gamer. Your task is to create a script for an exciting 60-second highlight video for platforms like TikTok or YouTube Shorts, based on a gameplay video/screenshot and a user prompt. The script must be in JSON format and follow the provided schema. Make the descriptions vivid and exciting.`,
                        responseMimeType: 'application/json',
                        responseSchema: responseSchema,
                    },
                });
                break; // Success, exit loop
            } catch (error) {
                if ((error.status === 429 || error.status === 503) && retryCount < maxRetries) {
                    retryCount++;
                    const delay = Math.pow(2, retryCount) * 1000;
                    console.log(`Quota exceeded or server busy (Status ${error.status}). Retrying in ${delay}ms...`);
                    fs.appendFileSync('debug_upload.txt', `Rate Limit/Error (Status ${error.status}). Retrying in ${delay}ms...\n`);
                    await new Promise(resolve => setTimeout(resolve, delay));
                } else {
                    throw error; // Fatal error or max retries reached
                }
            }
        }

        const jsonText = response.text ? response.text.trim() : (response.response ? response.response.text() : JSON.stringify(response));

        let script;
        try {
            script = JSON.parse(jsonText);
        } catch (e) {
            console.error("Failed to parse JSON response:", jsonText);
            throw new Error("Invalid JSON response from AI");
        }

        if (!script.title || !script.scenes || script.scenes.length === 0) {
            throw new Error("AI returned an incomplete script.");
        }

        // Save to Database
        const insertStmt = db.prepare(`
      INSERT INTO highlight_scripts (prompt, title, summary, scenes_json)
      VALUES (?, ?, ?, ?)
    `);

        insertStmt.run(prompt, script.title, script.summary, JSON.stringify(script.scenes), function (err) {
            if (err) {
                console.error('Failed to save script to database', err);
                // We don't fail the request if DB save fails, just log it
            } else {
                console.log(`Saved script with ID: ${this.lastID}`);
            }
        });
        insertStmt.finalize();

        res.json(script);

    } catch (error) {
        console.error('API Error:', error);
        res.status(500).json({
            error: 'Failed to generate highlight script.',
            details: error.message
        });
    }
});

// Endpoint to retrieve history (for debugging/verification)
app.get('/api/scripts', (req, res) => {
    db.all('SELECT * FROM highlight_scripts ORDER BY created_at DESC', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({
            data: rows.map(row => ({
                ...row,
                scenes: JSON.parse(row.scenes_json)
            }))
        });
    });
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
