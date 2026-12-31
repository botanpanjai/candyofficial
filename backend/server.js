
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

    const { servers, members, status, commands } = req.body ?? {};

    if (
        !Number.isInteger(servers) ||
        !Number.isInteger(members) ||
        !Number.isInteger(commands) ||
        servers < 0 ||
        members < 0 ||
        commands < 0 ||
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
        commands,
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

const DEV_CACHE_MS = 60 * 60 * 1000;
const DEV_RETRY_MS = 60 * 1000;

const devCache = new Map();
const devRequests = new Map();
const devRetry = new Map();

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function getDeveloper(key, id) {
    const cached = devCache.get(key);

    if (cached && cached.expiresAt > Date.now()) {
        return cached.data;
    }

    // กัน Request ซ้ำ
    if (devRequests.has(key)) {
        return devRequests.get(key);
    }

    // กันยิงซ้ำตอน Rate Limit
    if ((devRetry.get(key) || 0) > Date.now()) {
        return cached?.data ?? null;
    }

    const request = (async () => {
        try {
            if (!process.env.BOT_TOKEN) {
                throw new Error("BOT_TOKEN is missing");
            }

            for (let attempt = 0; attempt < 3; attempt++) {
                const response = await fetch(
                    `https://discord.com/api/v10/users/${id}`,
                    {
                        headers: {
                            Authorization: `Bot ${process.env.BOT_TOKEN}`
                        },
                        signal: AbortSignal.timeout(10000)
                    }
                );

                if (response.status === 429) {
                    const body = await response.json().catch(() => ({}));

                    const retryAfter =
                        Number(body.retry_after || response.headers.get("retry-after")) * 1000 || 60000;

                    console.warn(
                        `Discord Rate Limited: ${key}, retry after ${retryAfter}ms`
                    );

                    devRetry.set(key, Date.now() + retryAfter);

                    if (attempt < 2 && retryAfter <= 10000) {
                        await sleep(retryAfter);
                        continue;
                    }

                    return cached?.data ?? null;
                }

                if (!response.ok) {
                    throw new Error(`Discord returned ${response.status}`);
                }

                const user = await response.json();

                const data = {
                    key,
                    username: user.username,
                    global_name: user.global_name || user.username, // display name
                    avatar: user.avatar
                        ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${user.avatar.startsWith("a_") ? "gif" : "png"}?size=256`
                        : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(user.id) >> 22n) % 6n)}.png`
                };

                devCache.set(key, {
                    data,
                    expiresAt: Date.now() + DEV_CACHE_MS
                });

                devRetry.delete(key);

                console.log(`Developer "${key}" updated ✅`);

                return data;
            }

            return cached?.data ?? null;

        } catch (error) {
            console.error(
                `Fetch developer "${key}" failed:`,
                error.message
            );

            devRetry.set(key, Date.now() + DEV_RETRY_MS);

            return cached?.data ?? null;
        }
    })();

    devRequests.set(key, request);

    try {
        return await request;
    } finally {
        devRequests.delete(key);
    }
}

app.get("/api/developers", async (_req, res) => {
    try {
        const results = await Promise.all(
            Object.entries(DEVELOPERS).map(([key, id]) =>
                getDeveloper(key, id)
            )
        );

        res.json({
            success: true,
            developers: results.filter(Boolean)
        });

    } catch (error) {
        console.error("Developers API Error:", error);

        res.status(500).json({
            success: false,
            developers: []
        });
    }
});


app.listen(PORT, "0.0.0.0", () => {
    console.log(`server running on port ${PORT}`);
});

