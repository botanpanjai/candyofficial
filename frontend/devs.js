(async () => {
    try {
        const response = await fetch("https://candyofficial-backend.onrender.com/api/developers");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const { developers } = await response.json();

        for (const dev of developers) {
            const avatar = document.querySelector(`.av-${dev.key}`);
            if (!avatar) continue;

            const card = avatar.closest(".dev");
            avatar.style.backgroundImage = `url("${dev.avatar}")`;

          
            const displayName = dev.global_name || dev.globalName;
            if (displayName) card.querySelector(".dev-id h3").textContent = displayName;

            card.querySelector(".dev-id span").textContent = `@${dev.username}`;
        }
    } catch (error) {
        console.error("โหลดข้อมูล developer ไม่สำเร็จ:", error);
    }
})();

