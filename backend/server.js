
import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000
const BOT_SECRET2 = process.env.BOT_SECRET2;
const STALE_MS = 3 * 60 * 1000;

let botStats = {
    servers: 0,
    members: 0,
    status: "offline",
    updatedAt: null
};

// API รับข้อมูลจาก Discord Bot
app.post("/api/bot/stats", (req, res) => {

    if (!BOT_SECRET2 ||
        req.headers.authorization !== `Bearer ${BOT_SECRET2}`) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized"
        });
    }

    const { servers, members, status } = req.body ?? {};

    if (
        !Number.isInteger(servers) ||
        !Number.isInteger(members) ||
        servers < 0 ||
        members < 0 ||
        typeof status !== "string" ||
        status.length > 20
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid data"
        });
    }

    botStats = {
        servers,
        members,
        status,
        updatedAt: new Date().toISOString()
    };

    console.log("Bot Stats Updated:", botStats);

    res.json({
        success: true,
        message: "Stats updated"
    });
});

// สำหรับ Frontend
app.get("/api/bot/stats", (req, res) => {

    const stale = !botStats.updatedAt ||
        Date.now() - Date.parse(botStats.updatedAt) > STALE_MS;

    res.json({
        ...botStats,
        status: stale ? "offline" : botStats.status
    });
});


app.listen(PORT,"0.0.0.0",  () => {
    console.log(`server running on port ${PORT}`);
});