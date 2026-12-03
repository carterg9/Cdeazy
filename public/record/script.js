// add reactivity to vinyl covers 
document.addEventListener("DOMContentLoaded", () => {

    document.querySelectorAll(".album").forEach(album => {
        const vinyl = album.querySelector(".vinyl");

        album.addEventListener("mouseenter", () => { // roll vinyl out
            vinyl.style.transform = "translate(-50%, -50%) translateX(62px) rotate(65deg)";
        });

        album.addEventListener("mouseleave", () => { // roll vinyl back in
            vinyl.style.transform = "translate(-50%, -50%)";
        });
    });

});