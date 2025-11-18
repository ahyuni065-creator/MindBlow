// Toggle Tes
function toggleTes(id) {
    const form = document.getElementById("form" + id);
    form.classList.toggle("hidden");
}

// Hitung Tes
function hitungTes(id) {
    let form = document.getElementById("form" + id);
    let inputs = form.querySelectorAll("input");
    let total = 0;

    inputs.forEach(i => total += Number(i.value));

    let hasil = "";

    if (total <= 3) hasil = "🟢 Kondisi ringan, kamu masih aman.";
    else if (total <= 6) hasil = "🟡 Mulai ada gejala, coba istirahat & relaksasi.";
    else hasil = "🔴 Perlu perhatian lebih, coba konsultasi profesional.";

    document.getElementById("hasil" + id).innerHTML = 
        `<strong>Skor:</strong> ${total}<br>${hasil}`;
}

// RUANG CERITA
function simpanCerita() {
    const input = document.getElementById("inputCerita").value;

    if (input.trim() === "") return;

    let data = JSON.parse(localStorage.getItem("cerita") || "[]");
    data.push(input);

    localStorage.setItem("cerita", JSON.stringify(data));
    tampilCerita();

    document.getElementById("inputCerita").value = "";
}

function tampilCerita() {
    let data = JSON.parse(localStorage.getItem("cerita") || "[]");
    let box = document.getElementById("listCerita");

    box.innerHTML = "";

    data.forEach((c, i) => {
        box.innerHTML += `
            <div>
                <p>${c}</p>
                <button onclick="hapusCerita(${i})">Hapus</button>
            </div>
        `;
    });
}

function hapusCerita(i) {
    let data = JSON.parse(localStorage.getItem("cerita") || "[]");
    data.splice(i, 1);

    localStorage.setItem("cerita", JSON.stringify(data));
    tampilCerita();
}

tampilCerita();

// THEME CONTROL
function setTema(mode) {
    if (mode === "mint") {
        document.documentElement.style.setProperty("--gradient", "linear-gradient(135deg,#b3f0d1,#d9fff0)");
    } else if (mode === "purple") {
        document.documentElement.style.setProperty("--gradient", "linear-gradient(135deg,#c8b3f6,#e8d9ff)");
    } else {
        document.documentElement.style.setProperty("--gradient", "linear-gradient(135deg,#b3f0d1,#c8b3f6)");
    }
}
