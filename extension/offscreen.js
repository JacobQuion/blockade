const sfx = new URLSearchParams(location.search).get("sfx");
if (sfx === "fail") { const a = new Audio("trombone.mp3"); a.volume = 1; a.play().catch(() => {}); }
