
import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000
const BOT_SECRET = process.env.BOT_SECRET;
const STALE_MS = 3 * 60 * 1000;

let botStats = {
    servers: 0,
    members: 0,
    status: "offline🔴",
    updatedAt: null
};

// API รับข้อมูลจาก Discord Bot
app.post("/api/bot/stats", (req, res) => {

    if (!BOT_SECRET ||
        req.headers.authorization !== `Bearer ${BOT_SECRET}`) {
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

const DEVELOPERS = {
    yandev: "1405831980473389126",
    ami: "1475391938373877770",
    shiba: "1390221123098116228"
};

const DEV_CACHE_MS = 60 * 60 * 1000; // 1 ชั่วโมง
const devCache = new Map();

async function getDeveloper(key, id) {
    const cached = devCache.get(key);
    if (cached && cached.expiresAt > Date.now()) return cached.data;

    try {
        const response = await fetch(`https://discord.com/api/v10/users/${id}`, {
            headers: { Authorization: `Bot ${process.env.BOT_TOKEN}` },
            signal: AbortSignal.timeout(5000)
        });

        if (!response.ok) throw new Error(`Discord returned ${response.status}`);

        const user = await response.json();
        const data = {
            key,
            username: user.username,
            avatar: user.avatar
                ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${user.avatar.startsWith("a_") ? "gif" : "png"}?size=256`
                : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user.id) >> 22n) % 6n)}.png`
        };

        devCache.set(key, { data, expiresAt: Date.now() + DEV_CACHE_MS });
        return data;
    } catch (error) {
        console.error(`Fetch developer "${key}" failed:`, error.message);
        return cached?.data ?? null; 
    }
}

app.get("/api/developers", async (_req, res) => {
    const results = await Promise.all(
        Object.entries(DEVELOPERS).map(([key, id]) => getDeveloper(key, id))
    );

    res.json({ success: true, developers: results.filter(Boolean) });
});




app.listen(PORT,"0.0.0.0",  () => {
    console.log(`server running on port ${PORT}`);
});