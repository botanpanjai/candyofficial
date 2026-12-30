(async () => {
    try {
        const response = await fetch("http://localhost:3000/api/developers");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const { developers } = await response.json();

        for (const dev of developers) {
            const avatar = document.querySelector(`.av-${dev.key}`);
            if (!avatar) continue;

            avatar.style.backgroundImage = `url("${dev.avatar}")`;
            avatar.closest(".dev").querySelector(".dev-id span").textContent = `@${dev.username}`;
        }
    } catch (error) {
        console.error("โหลดข้อมูล developer ไม่สำเร็จ:", error);
    }
})();