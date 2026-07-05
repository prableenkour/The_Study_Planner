// Load navbar and footer dynamically
function loadComponent(id, file) {
    fetch(file)
        .then(response => response.text())
        .then(data => {
            document.getElementById(id).innerHTML = data;
        });
}

// Load components in each page
window.onload = function () {
    if (document.getElementById("navbar")) {
        loadComponent("navbar", "components/navbar.html");
    }
    if (document.getElementById("footer")) {
        loadComponent("footer", "components/footer.html");
    }
};
