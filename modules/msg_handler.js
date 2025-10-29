
//-----------------------------------------------------------
export function showMessage(msg, type = "info", timeout = 3000) {

    try {
        let banner = document.getElementById("app-msg-banner");
        if (!banner) {
            banner = document.createElement("div");
            banner.id = "app-msg-banner";
            banner.setAttribute("role", "status");
            banner.style.position = "fixed";
            banner.style.left = "50%";
            banner.style.top = "16px";
            banner.style.transform = "translateX(-50%)";
            banner.style.zIndex = "9999";
            banner.style.padding = "10px 16px";
            banner.style.borderRadius = "10px";
            banner.style.border = "1px solid #ccc";
            banner.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
            banner.style.fontFamily = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
            banner.style.display = "none";
            document.body.appendChild(banner);
        }

        const palette = {
            info: { bg: "#f7f7f7", color: "#000", border: "#ccc" },
            success: { bg: "#e8f5e9", color: "#1b5e20", border: "#c8e6c9" },
            error: { bg: "#ffebee", color: "#b00020", border: "#ffcdd2" },
            warning: { bg: "#fff8e1", color: "#8d6e63", border: "#ffe0b2" }
        };

        const colors = palette[type] || palette.info;
        banner.style.background = colors.bg;
        banner.style.color = colors.color;
        banner.style.borderColor = colors.border;
        banner.textContent = String(msg ?? "");
        banner.style.display = "block";

        if (banner.__timeoutId) {
            clearTimeout(banner.__timeoutId);
        }
        if (timeout) {
            banner.__timeoutId = setTimeout(() => {
                banner.style.display = "none";
            }, timeout);
        }
    } catch (error) {
        console.log(`[${type}] ${msg}`);
    }

}

//-----------------------------------------------------------

// add more functions below for handling messages when needed