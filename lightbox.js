
document.addEventListener("DOMContentLoaded", () => {

    // Create the lightbox dynamically.
    const lightbox = document.createElement("dialog");

    lightbox.className = "lightbox";
    lightbox.setAttribute("aria-label", "Expanded image");

    lightbox.innerHTML = `
        <button class="lightbox-close"
                aria-label="Close image">×</button>

        <div class="lightbox-view">
            <img class="lightbox-image" alt="">
        </div>

        <p class="lightbox-caption"></p>

        <div class="lightbox-controls">
            <button class="zoom-out">−</button>
            <button class="zoom-reset">Reset</button>
            <button class="zoom-in">+</button>
        </div>
    `;

    document.body.appendChild(lightbox);

    const image = lightbox.querySelector(".lightbox-image");
    const caption = lightbox.querySelector(".lightbox-caption");

    let zoom = 1;

    function updateZoom() {
        image.style.width = `${zoom * 100}%`;
    }

    function openImage(source) {
        zoom = 1;
        image.src = source.currentSrc || source.src;
        image.alt = source.alt;

        caption.textContent =
            source.closest("figure")
                ?.querySelector("figcaption")
                ?.textContent || source.alt;

        updateZoom();
        lightbox.showModal();
    }

    // Automatically enable all gallery images.
    document.querySelectorAll(".gallery img").forEach(img => {

        img.tabIndex = 0;

        img.addEventListener("click", () => {
            openImage(img);
        });

        img.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openImage(img);
            }
        });
    });

    // Zoom controls.
    lightbox.querySelector(".zoom-in")
        .addEventListener("click", () => {
            zoom = Math.min(zoom + 0.25, 5);
            updateZoom();
        });

    lightbox.querySelector(".zoom-out")
        .addEventListener("click", () => {
            zoom = Math.max(zoom - 0.25, 1);
            updateZoom();
        });

    lightbox.querySelector(".zoom-reset")
        .addEventListener("click", () => {
            zoom = 1;
            updateZoom();
        });

    // Close the lightbox.
    lightbox.querySelector(".lightbox-close")
        .addEventListener("click", () => {
            lightbox.close();
        });

    // Clicking the surrounding background closes it.
    lightbox.addEventListener("click", event => {
        if (event.target === lightbox) {
            lightbox.close();
        }
    });

    lightbox.addEventListener("close", () => {
        image.removeAttribute("src");
    });

});
