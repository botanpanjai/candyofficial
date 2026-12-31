
const API_URL = "https://candyofficial-backend.onrender.com";

async function loadStatBots() {
    try {
        const response = await fetch(`${API_URL}/api/bot/stats`);


        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();


        document.getElementById('servers').textContent =
            Number(data.servers).toLocaleString('en-US');

        document.getElementById('members').textContent =
            Number(data.members).toLocaleString('en-US');

        document.getElementById('command').textContent =
            Number(data.commands).toLocaleString('en-US');

        document.querySelector('.eyebrow').textContent =
            String(`สถานะบอท: ${data.status}`).toLocaleString('en-US');



    } catch (error) {
        console.error('โหลดสถิติไม่สำเร็จ:', error);
    }
}

loadStatBots()

setInterval(loadStatBots, 60000)
