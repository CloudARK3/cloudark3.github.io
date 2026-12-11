/* =========================================================
   LANDCHECK 360 - JAVASCRIPT UTAMA (revisi)
   Data bidang tanah: SIMULASI, bukan data pertanahan sebenarnya.
   Model 3D: ilustrasi konseptual tanpa skala resmi,
   bukan denah, replika, maupun hasil pengukuran.
========================================================= */

/* 1. DATA DAN PERHITUNGAN AUDIT */

const dataBidang = [
    { id: "P-01", bt: 500, su: 500 },
    { id: "P-02", bt: 425, su: 430 },
    { id: "P-03", bt: 780, su: 748 },
    { id: "P-04", bt: 300, su: 300 },
    { id: "P-05", bt: 650, su: 669 },
    { id: "P-06", bt: 900, su: 870 }
];

// Ambang ini PARAMETER LATIHAN, bukan ketentuan hukum.
let toleransiPersen = 2;

const STATUS = {
    sesuai: { label: "Sesuai",                              warna: "#4FA98A" },
    kecil:  { label: "Selisih kecil (≤ ambang simulasi)",   warna: "#E3B04B" },
    telaah: { label: "Perlu ditelaah (> ambang simulasi)",  warna: "#D9675F" }
};

const fmt = (n, d = 2) => n.toLocaleString("id-ID", { maximumFractionDigits: d });
const fmtS = n => (n > 0 ? "+" : n < 0 ? "−" : "") + fmt(Math.abs(n));
const bulat2 = n => Math.round(n * 100) / 100;

function hitung() {
    dataBidang.forEach(d => {
        d.selisih = bulat2(d.su - d.bt);
        d.persen = bulat2(d.selisih / d.bt * 100);
        d.kode = d.selisih === 0 ? "sesuai"
               : Math.abs(d.persen) <= toleransiPersen ? "kecil" : "telaah";
        d.status = STATUS[d.kode].label;
    });
}

/* 2. DASHBOARD, TABEL, DAN ANALISIS */

function isiData() {
    const totalBT = bulat2(dataBidang.reduce((a, d) => a + d.bt, 0));
    const totalSU = bulat2(dataBidang.reduce((a, d) => a + d.su, 0));
    const neto = bulat2(totalSU - totalBT);
    const mutlak = bulat2(dataBidang.reduce((a, d) => a + Math.abs(d.selisih), 0));
    const persenMutlak = bulat2(mutlak / totalBT * 100);

    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set("jumlahBidang", dataBidang.length);
    set("totalBT", fmt(totalBT) + " m²");
    set("totalSU", fmt(totalSU) + " m²");
    set("totalSelisih", fmtS(neto) + " m²");
    set("totalMutlak", fmt(mutlak) + " m²");

    let html = `<table>
        <caption class="sr-only">Perbandingan luas Buku Tanah dan Surat Ukur data simulasi</caption>
        <thead><tr>
            <th scope="col">ID Bidang</th><th scope="col">Luas BT (m²)</th>
            <th scope="col">Luas SU (m²)</th><th scope="col">Selisih SU − BT (m²)</th>
            <th scope="col">Selisih (%)</th><th scope="col">Status</th>
        </tr></thead><tbody>`;
    dataBidang.forEach(d => {
        html += `<tr>
            <th scope="row">${d.id}</th><td>${fmt(d.bt)}</td><td>${fmt(d.su)}</td>
            <td>${fmtS(d.selisih)}</td><td>${fmtS(d.persen)}</td>
            <td><span class="badge ${d.kode}">${d.status}</span></td></tr>`;
    });
    html += "</tbody></table>";
    document.getElementById("tabelData").innerHTML = html;

    const n = { sesuai: 0, kecil: 0, telaah: 0 };
    dataBidang.forEach(d => n[d.kode]++);
    const maks = dataBidang.reduce((a, d) => Math.abs(d.selisih) > Math.abs(a.selisih) ? d : a);

    document.getElementById("hasilAnalisis").innerHTML = `
        <h3>Hasil Latihan Audit (Data Simulasi)</h3>
        <p>Jumlah bidang: <strong>${dataBidang.length}</strong> · Total BT: <strong>${fmt(totalBT)} m²</strong> · Total SU: <strong>${fmt(totalSU)} m²</strong></p>
        <p>Selisih neto (SU − BT): <strong>${fmtS(neto)} m²</strong>. Selisih mutlak total: <strong>${fmt(mutlak)} m²</strong> (${fmt(persenMutlak)}% dari total BT).</p>
        <p>Selisih neto dapat tampak kecil karena selisih positif dan negatif saling meniadakan, sehingga selisih mutlak dan selisih per bidang perlu dibaca bersama.</p>
        <p>Dengan ambang simulasi <strong>${fmt(toleransiPersen)}%</strong>: ${n.sesuai} bidang sesuai, ${n.kecil} selisih kecil, ${n.telaah} perlu ditelaah.</p>
        <p>Selisih mutlak terbesar: <strong>${maks.id}</strong> (${fmtS(maks.selisih)} m²; ${fmtS(maks.persen)}%).</p>
        <p>Selisih positif berarti SU lebih besar daripada BT; selisih negatif berarti SU lebih kecil.</p>
        <p><em>Batasan:</em> selisih ini belum menunjukkan angka mana yang benar dan penyebabnya tidak dapat disimpulkan dari data ini. Ambang adalah parameter latihan, bukan ketentuan hukum. Data merupakan simulasi pembelajaran, bukan penetapan status hukum atau kondisi fisik bidang tanah.</p>`;
    tampilInfoBidang();
}

function tampilInfoBidang() {
    const el = document.getElementById("infoBidang");
    if (!el) return;
    const d = window.bidangTerpilih;
    el.innerHTML = !d
        ? "Klik salah satu kotak bidang (P-01 s.d. P-06) pada model 3D untuk melihat datanya."
        : `<strong>${d.id}</strong> · BT ${fmt(d.bt)} m² · SU ${fmt(d.su)} m² · Selisih ${fmtS(d.selisih)} m² (${fmtS(d.persen)}%) · <span class="badge ${d.kode}">${d.status}</span>`;
}

function perbaruiSemua() {
    hitung();
    isiData();
    buatGrafik();
    if (window.perbaruiBidang3D) window.perbaruiBidang3D();
}

function pasangToleransi() {
    const input = document.getElementById("toleransi");
    if (!input) return;
    input.addEventListener("input", () => {
        const v = parseFloat(input.value);
        toleransiPersen = Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 2;
        perbaruiSemua();
    });
}

/* 3. MEMUAT PUSTAKA (dipisah agar kegagalan satu pustaka tidak menggagalkan yang lain) */

function muatLibrary(url) {
    return new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = url;
        s.onload = () => resolve();
        s.onerror = () => { s.remove(); reject(new Error("Tidak dapat memuat " + url)); };
        document.head.appendChild(s);
    });
}

async function muatCadangan(urls) {
    let error;
    for (const url of urls) {
        try { await muatLibrary(url); return; } catch (e) { error = e; }
    }
    throw error;
}

async function siapkanChart() {
    if (typeof Chart !== "undefined") return;
    await muatCadangan([
        "libs/chart.umd.min.js",   // salinan lokal (opsional, lihat README)
        "https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js",
        "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js"
    ]);
}

async function siapkanThree() {
    if (typeof THREE === "undefined") {
        await muatCadangan([
            "libs/three.min.js",
            "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.128.0/three.min.js",
            "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js"
        ]);
    }
    if (typeof THREE.OrbitControls === "undefined") {
        await muatCadangan([
            "libs/OrbitControls.js",
            "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js",
            "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.128.0/examples/js/controls/OrbitControls.js"
        ]);
    }
}

/* 4. GRAFIK AUDIT */

function buatGrafik() {
    if (typeof Chart === "undefined") return;
    ["chartAudit", "chartSelisih"].forEach(k => { if (window[k]) window[k].destroy(); });

    const label = dataBidang.map(d => d.id);
    window.chartAudit = new Chart(document.getElementById("grafikAudit"), {
        type: "bar",
        data: { labels: label, datasets: [
            { label: "Buku Tanah (BT)", data: dataBidang.map(d => d.bt), backgroundColor: "#49436D", borderRadius: 7 },
            { label: "Surat Ukur (SU)", data: dataBidang.map(d => d.su), backgroundColor: "#53C8D5", borderRadius: 7 }
        ]},
        options: { responsive: true, plugins: { title: { display: true, text: "Luas BT dan SU per bidang (simulasi)", color: "#302C4F" } },
            scales: { y: { beginAtZero: true, title: { display: true, text: "Luas (m²)" } } } }
    });

    window.chartSelisih = new Chart(document.getElementById("grafikSelisih"), {
        type: "bar",
        data: { labels: label, datasets: [{
            label: "Selisih SU − BT (m²)",
            data: dataBidang.map(d => d.selisih),
            backgroundColor: dataBidang.map(d => STATUS[d.kode].warna),
            borderRadius: 7
        }]},
        options: { responsive: true, plugins: {
            legend: { display: false },
            title: { display: true, text: "Selisih SU − BT per bidang (warna = status terhadap ambang simulasi)", color: "#302C4F" },
            tooltip: { callbacks: { afterLabel: c => `${fmtS(dataBidang[c.dataIndex].persen)}% · ${dataBidang[c.dataIndex].status}` } } },
            scales: { y: { title: { display: true, text: "Selisih (m²)" } } } }
    });
}

/* =========================================================
   5. MEMBUAT MINIATUR 3D KAMPUS
========================================================= */

function buatKampus3D() {
    const wadah = document.getElementById("campus3D");
    const loading = document.getElementById("loading3D");

    if (!wadah) return;

    // Bersihkan tampilan sebelumnya
    if (window.landcheckRenderer) {
        window.landcheckRenderer.dispose();
        window.landcheckRenderer.domElement.remove();
    }

    const kasar = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#B9DCEB");

    const camera = new THREE.PerspectiveCamera(
        42,
        wadah.clientWidth / wadah.clientHeight,
        0.1,
        500
    );

    camera.position.set(12, 88, 100);

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(wadah.clientWidth, wadah.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;

    wadah.appendChild(renderer.domElement);
    window.landcheckRenderer = renderer;

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 25;
    controls.maxDistance = 170;
    controls.maxPolarAngle = Math.PI / 2.05;

    // Cahaya
    scene.add(new THREE.AmbientLight("#FFFFFF", 0.65));

    const matahari = new THREE.DirectionalLight("#FFF0D8", 1.1);
    matahari.position.set(45, 80, 40);
    matahari.castShadow = true;
    matahari.shadow.mapSize.set(kasar ? 1024 : 2048, kasar ? 1024 : 2048);
    Object.assign(matahari.shadow.camera, { left: -65, right: 65, top: 65, bottom: -65, near: 10, far: 220 });
    matahari.shadow.camera.updateProjectionMatrix();
    scene.add(matahari);

    scene.add(
        new THREE.HemisphereLight("#DCEEFF", "#657B55", 0.4)
    );


    /* =====================================================
       6. FUNGSI DASAR OBJEK
    ===================================================== */

    function material(warna, roughness = 0.85) {
        return new THREE.MeshStandardMaterial({
            color: warna,
            roughness,
            metalness: 0
        });
    }

    function tambah(geometry, mat, x, y, z, nama = "") {
        const obj = new THREE.Mesh(geometry, mat);
        obj.position.set(x, y, z);
        obj.name = nama;
        obj.castShadow = true;
        obj.receiveShadow = true;
        scene.add(obj);
        return obj;
    }

    function kotak(x, y, z, w, h, d, warna, nama = "") {
        return tambah(
            new THREE.BoxGeometry(w, h, d),
            material(warna),
            x, y + h / 2, z,
            nama
        );
    }

    function bidang(x, z, w, d, warna, nama = "") {
        const obj = tambah(
            new THREE.PlaneGeometry(w, d),
            material(warna),
            x, 0.035, z,
            nama
        );

        obj.rotation.x = -Math.PI / 2;
        return obj;
    }


    /* =====================================================
       7. FUNGSI ATAP PELANA
    ===================================================== */

    function buatAtapPelana(grup, lebar, panjang, tinggi, warna) {
        const bentuk = new THREE.Shape();

        bentuk.moveTo(-lebar / 2, 0);
        bentuk.lineTo(0, tinggi);
        bentuk.lineTo(lebar / 2, 0);
        bentuk.closePath();

        const geometri = new THREE.ExtrudeGeometry(bentuk, {
            depth: panjang,
            bevelEnabled: false
        });

        const atap = new THREE.Mesh(
            geometri,
            material(warna)
        );

        atap.position.set(
            0,
            0,
            -panjang / 2
        );

        atap.castShadow = true;
        atap.receiveShadow = true;
        grup.add(atap);

        // Bubungan
        const bubungan = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.12, panjang + 0.4, 10),
            material("#77392F")
        );

        bubungan.rotation.x = Math.PI / 2;
        bubungan.position.set(0, tinggi, 0);
        grup.add(bubungan);

        // Ujung atap depan dan belakang
        [-1, 1].forEach(sisi => {
            const lis = new THREE.Mesh(
                new THREE.BoxGeometry(lebar + 0.6, 0.18, 0.18),
                material("#713A30")
            );

            lis.position.set(
                0,
                0.08,
                sisi * (panjang / 2 + 0.05)
            );

            grup.add(lis);
        });

        return atap;
    }


    /* =====================================================
       8. FUNGSI DETAIL GEDUNG
    ===================================================== */

    function buatGedung(
        nama, x, z, lebar, panjang, tinggi,
        warnaDinding = "#E8D5B8",
        warnaAtap = "#A64F3D"
    ) {
        const grup = new THREE.Group();

        const dinding = material(warnaDinding);
        const kaca = material("#477B91", 0.3);
        const kusen = material("#F6E9D1");
        const pintuMat = material("#694832");

        // Pondasi dan lantai
        const pondasi = new THREE.Mesh(
            new THREE.BoxGeometry(lebar + 0.7, 0.4, panjang + 0.7),
            material("#9C978D")
        );
        pondasi.position.y = 0.2;
        grup.add(pondasi);

        // Badan bangunan
        const badan = new THREE.Mesh(
            new THREE.BoxGeometry(lebar, tinggi, panjang),
            dinding
        );
        badan.position.y = tinggi / 2 + 0.4;
        badan.castShadow = true;
        badan.receiveShadow = true;
        grup.add(badan);

        // Lis dinding
        const lis = new THREE.Mesh(
            new THREE.BoxGeometry(lebar + 0.2, 0.22, panjang + 0.2),
            material("#D3C0A2")
        );
        lis.position.y = 0.52;
        grup.add(lis);

        // Atap miring
        const tinggiAtap = Math.max(2, lebar * 0.22);

        const grupAtap = new THREE.Group();
        buatAtapPelana(
            grupAtap,
            lebar + 1.1,
            panjang + 1.1,
            tinggiAtap,
            warnaAtap
        );

        grupAtap.position.y = tinggi + 0.4;
        grup.add(grupAtap);

        // Garis detail genteng di kedua sisi atap
        for (let i = 1; i <= 5; i++) {
            const posisiX = -lebar / 2 + (i / 6) * lebar;

            const garis = new THREE.Mesh(
                new THREE.BoxGeometry(0.045, 0.045, panjang * 0.85),
                material("#7F392F")
            );

            garis.position.set(
                posisiX,
                tinggi + 0.4 + tinggiAtap * (1 - Math.abs(posisiX) / (lebar / 2)) * 0.45,
                0
            );

            grup.add(garis);
        }

        // Teras
        const teras = new THREE.Mesh(
            new THREE.BoxGeometry(lebar * 0.82, 0.2, 2.1),
            material("#C7B496")
        );
        teras.position.set(0, 0.5, panjang / 2 + 1);
        grup.add(teras);

        // Pilar teras
        const jumlahPilar = Math.max(3, Math.floor(lebar / 3));

        for (let i = 0; i < jumlahPilar; i++) {
            const px = -lebar / 2 + (i + 0.5) * lebar / jumlahPilar;

            const pilar = new THREE.Mesh(
                new THREE.BoxGeometry(0.3, tinggi * 0.8, 0.3),
                kusen
            );

            pilar.position.set(
                px, tinggi * 0.4 + 0.5, panjang / 2 + 0.8
            );

            grup.add(pilar);
        }

        // Pintu utama
        const pintu = new THREE.Mesh(
            new THREE.BoxGeometry(1.4, 2.4, 0.12),
            pintuMat
        );
        pintu.position.set(0, 1.7, panjang / 2 + 0.12);
        grup.add(pintu);

        // Kanopi pintu
        const kanopi = new THREE.Mesh(
            new THREE.BoxGeometry(2.2, 0.18, 1.1),
            material(warnaAtap)
        );
        kanopi.position.set(0, tinggi * 0.72, panjang / 2 + 0.65);
        grup.add(kanopi);

        // Jendela depan lengkap dengan bingkai
        const jumlahJendela = Math.max(3, Math.floor(lebar / 2.2));

        for (let i = 0; i < jumlahJendela; i++) {
            const px = -lebar / 2 + (i + 0.5) * lebar / jumlahJendela;

            if (Math.abs(px) < 1.3) continue;

            const jendela = new THREE.Mesh(
                new THREE.BoxGeometry(1.05, 1.2, 0.1),
                kaca
            );

            jendela.position.set(
                px, tinggi * 0.62 + 0.4, panjang / 2 + 0.08
            );

            grup.add(jendela);

            [-0.57, 0.57].forEach(dx => {
                const bingkai = new THREE.Mesh(
                    new THREE.BoxGeometry(0.09, 1.4, 0.15),
                    kusen
                );

                bingkai.position.set(
                    px + dx, tinggi * 0.62 + 0.4, panjang / 2 + 0.1
                );

                grup.add(bingkai);
            });

            const ambang = new THREE.Mesh(
                new THREE.BoxGeometry(1.25, 0.12, 0.2),
                material("#D0BFA4")
            );

            ambang.position.set(
                px, tinggi * 0.62 - 0.3, panjang / 2 + 0.12
            );

            grup.add(ambang);
        }

        // Jendela samping
        for (let i = 0; i < 4; i++) {
            const jendelaSamping = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 1.1, 0.95),
                kaca
            );

            jendelaSamping.position.set(
                lebar / 2 + 0.06,
                tinggi * 0.6,
                -panjang / 2 + (i + 1) * panjang / 5
            );

            grup.add(jendelaSamping);
        }

        // Tangga masuk
        for (let i = 0; i < 3; i++) {
            const tangga = new THREE.Mesh(
                new THREE.BoxGeometry(2.2, 0.14, 0.35),
                material("#B8A68C")
            );

            tangga.position.set(
                0, 0.22 - i * 0.04,
                panjang / 2 + 2.05 + i * 0.3
            );

            grup.add(tangga);
        }

        // Ventilasi
        const ventilasi = new THREE.Mesh(
            new THREE.BoxGeometry(1.1, 0.3, 0.1),
            material("#73949B")
        );

        ventilasi.position.set(
            0, tinggi - 0.45, panjang / 2 + 0.1
        );

        grup.add(ventilasi);

        grup.position.set(x, 0, z);
        grup.name = nama;
        scene.add(grup);

        return grup;
    }


    /* =====================================================
       9. LAHAN DAN TATA LETAK KAMPUS
    ===================================================== */

    const tanah = tambah(
        new THREE.PlaneGeometry(105, 92),
        material("#A9BC94"),
        0, -0.12, 0,
        "Lahan kampus"
    );
    tanah.rotation.x = -Math.PI / 2;

    // Lapangan terbuka sisi kiri
    bidang(-36, 10, 23, 30, "#B8B88F", "Lapangan terbuka");

    // Area taman tengah
    bidang(-2, 13, 35, 18, "#91B47D", "Taman tengah");


    /* =====================================================
       10. JALAN KAMPUS
    ===================================================== */

    const jalan = "#858B8E";

    kotak(-49, 0, 0, 2.5, 0.12, 78, jalan, "Jalan barat");
    kotak(49, 0, 0, 2.5, 0.12, 78, jalan, "Jalan timur");
    kotak(-2, 0, 0, 3.2, 0.12, 78, jalan, "Jalan utama");
    kotak(0, 0, -15, 96, 0.12, 2.6, jalan, "Jalan utara");
    kotak(0, 0, 15, 96, 0.12, 2.6, jalan, "Jalan selatan");
    kotak(-35, 0, 33, 25, 0.12, 2.5, jalan, "Jalan lapangan");

    // Marka jalan
    for (let z = -35; z <= 35; z += 7) {
        kotak(-2, 0.15, z, 0.12, 0.025, 2.3, "#F8F3E5");
    }


    /* =====================================================
       11. GEDUNG ILUSTRATIF (tata letak rekaan, bukan denah resmi)
    ===================================================== */

    // Tata letak rekaan agar tidak saling tumpang tindih; bukan denah resmi.
    buatGedung("Gedung Utara Barat", -34, -31, 11, 8, 4.5);
    buatGedung("Gedung Utara Tengah", -15, -31, 12, 8, 4.5);
    buatGedung("Gedung Utara Timur", 9, -31, 13, 8, 4.5);
    buatGedung("Gedung Barat 1", -34, -9, 10, 8, 4.5);
    buatGedung("Gedung Barat 2", -20, 2, 10, 8, 4.2);
    buatGedung("Gedung Tengah 1", -9, -7, 10, 10, 5);
    buatGedung("Gedung Tengah 2", -9, 7, 10, 7, 4.5);
    buatGedung("Gedung Timur Utara", 25, -30, 16, 8, 5);
    buatGedung("Gedung Timur Tengah 1", 25, -9, 16, 7, 5);
    buatGedung("Gedung Timur Tengah 2", 25, 5, 16, 7, 5);
    buatGedung("Gedung Timur Selatan", 25, 22, 15, 8, 4.5);
    buatGedung("Gedung Selatan Barat", -32, 23, 11, 8, 4);
    buatGedung("Gedung Selatan Tengah", -15, 25, 12, 8, 4.5);
    buatGedung("Gedung Selatan Timur", 7, 26, 12, 8, 4);


    /* =====================================================
       12. LAPANGAN OLAHRAGA
    ===================================================== */

    function buatLapangan(x, z, w, d, warna, nama) {
        kotak(x, 0.12, z, w, 0.12, d, warna, nama);

        const garis = material("#FFFFFF");

        const tepi1 = tambah(
            new THREE.BoxGeometry(w - 0.4, 0.025, 0.08),
            garis, x, 0.25, z - d / 2 + 0.3
        );

        const tepi2 = tambah(
            new THREE.BoxGeometry(w - 0.4, 0.025, 0.08),
            garis, x, 0.25, z + d / 2 - 0.3
        );

        const tepi3 = tambah(
            new THREE.BoxGeometry(0.08, 0.025, d - 0.4),
            garis, x - w / 2 + 0.3, 0.25, z
        );

        const tepi4 = tambah(
            new THREE.BoxGeometry(0.08, 0.025, d - 0.4),
            garis, x + w / 2 - 0.3, 0.25, z
        );
    }

    buatLapangan(-36, 10, 9, 15, "#397FAD", "Lapangan olahraga");
    buatLapangan(10, -20, 8, 6, "#A76F65", "Lapangan kegiatan");
    buatLapangan(40, 0, 8, 12, "#6299AE", "Lapangan timur");


    /* =====================================================
       13. POHON, TAMAN, DAN SEMAK
    ===================================================== */

    function buatPohon(x, z, skala = 1) {
        const batang = tambah(
            new THREE.CylinderGeometry(
                0.16 * skala, 0.23 * skala, 1.5 * skala, 10
            ),
            material("#765138"),
            x, 0.75 * skala, z
        );

        const daun = tambah(
            new THREE.SphereGeometry(1.1 * skala, 16, 12),
            material("#347D4D"),
            x, 1.9 * skala, z
        );

        daun.scale.y = 1.15;
    }

    [
        [-45,-30],[-45,-10],[-45,10],[-45,30],
        [-28,-24],[-27,-2],[-28,20],
        [-18,-20],[-18,13],[-18,34],
        [0,-35],[15,-35],[35,-35],
        [44,-25],[44,-8],[44,12],[44,28],
        [31,31],[13,34],[0,34],
        [-42,35],[-32,35],[-22,35]
    ].forEach(p => buatPohon(p[0], p[1], 0.9));

    // Semak taman
    for (let i = 0; i < 8; i++) {
        const semak = tambah(
            new THREE.SphereGeometry(0.45, 10, 8),
            material("#548B55"),
            -28 + i * 2, 0.45, -18
        );

        semak.scale.set(1.3, 0.8, 1);
    }


    /* =====================================================
       14. PARKIR, PAGAR, DAN LAMPU
    ===================================================== */

    // Area parkir
    kotak(40, 0.06, 23, 10, 0.12, 10, "#777F84", "Parkir");

    for (let i = 0; i < 5; i++) {
        kotak(36 + i * 2, 0.15, 23, 0.08, 0.025, 8, "#F8F4E8");
    }

    // Pagar
    function pagar(x1, z1, x2, z2) {
        const dx = x2 - x1;
        const dz = z2 - z1;
        const panjang = Math.sqrt(dx * dx + dz * dz);

        const obj = kotak(
            (x1 + x2) / 2,
            0.1,
            (z1 + z2) / 2,
            panjang,
            0.8,
            0.15,
            "#D0C6B4",
            "Pagar kampus"
        );

        obj.rotation.y = -Math.atan2(dz, dx);
    }

    pagar(-50, -43, 50, -43);
    pagar(-50, 43, 50, 43);
    pagar(-50, -43, -50, 43);
    pagar(50, -43, 50, 43);

    // Lampu taman
    function lampuTaman(x, z) {
        tambah(
            new THREE.CylinderGeometry(0.06, 0.09, 3, 8),
            material("#4F565A"),
            x, 1.5, z
        );

        tambah(
            new THREE.SphereGeometry(0.2, 10, 10),
            material("#FFE7A6"),
            x, 3.1, z
        );
    }

    [
        [-40,-35],[-40,0],[-40,35],
        [40,-35],[40,0],[40,35],
        [0,-38],[0,38]
    ].forEach(p => lampuTaman(p[0], p[1]));


    /* =====================================================
       15. BIDANG SIMULASI
    ===================================================== */

    /* BIDANG SIMULASI: sisi kotak = akar(luas BT) x 0,14 (skala ilustratif, bukan skala peta);
       warna mengikuti status terhadap ambang simulasi; klik untuk melihat data. */

    bidang(8.5, 0, 15, 22, "#CBD5B3", "Area bidang simulasi");

    const bidang3D = [];
    const jangkar = [[3.5, -5], [8.5, -5], [13.5, -5], [3.5, 5], [8.5, 5], [13.5, 5]];

    function labelSprite(teks) {
        const c = document.createElement("canvas");
        c.width = 256; c.height = 96;
        const g = c.getContext("2d");
        g.fillStyle = "rgba(48,44,79,0.9)";
        g.fillRect(0, 0, 256, 96);
        g.fillStyle = "#FFFFFF";
        g.font = "bold 52px sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(teks, 128, 50);
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
        s.scale.set(3.2, 1.2, 1);
        return s;
    }

    dataBidang.forEach((d, i) => {
        const sisi = Math.sqrt(d.bt) * 0.14;
        const m = kotak(jangkar[i][0], 0.1, jangkar[i][1], sisi, 0.5, sisi, STATUS[d.kode].warna, d.id);
        m.userData.data = d;
        const lb = labelSprite(d.id);
        lb.position.set(jangkar[i][0], 1.9, jangkar[i][1]);
        scene.add(lb);
        bidang3D.push(m);
    });

    window.perbaruiBidang3D = () => bidang3D.forEach(m => m.material.color.set(STATUS[m.userData.data.kode].warna));

    // Klik bidang (bukan seret) untuk menampilkan data
    const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
    const el = renderer.domElement;
    let awal = null;
    el.addEventListener("pointerdown", e => { awal = [e.clientX, e.clientY]; });
    el.addEventListener("pointerup", e => {
        if (!awal || Math.hypot(e.clientX - awal[0], e.clientY - awal[1]) > 5) return;
        const r = el.getBoundingClientRect();
        ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ptr, camera);
        const hit = ray.intersectObjects(bidang3D)[0];
        bidang3D.forEach(m => m.material.emissive.set("#000000"));
        window.bidangTerpilih = hit ? hit.object.userData.data : null;
        if (hit) hit.object.material.emissive.set("#3A3A66");
        tampilInfoBidang();
    });

    // Kunci/aktifkan kontrol 3D agar gulir halaman (terutama di ponsel) tidak terhambat
    const tombol = document.getElementById("toggle3D");
    function setKontrol(aktif) {
        controls.enabled = aktif;
        el.style.touchAction = aktif ? "none" : "pan-y";
        if (tombol) {
            tombol.textContent = aktif ? "🔓 Kontrol 3D aktif · klik untuk mengunci" : "🔒 Kontrol 3D terkunci · klik untuk mengaktifkan";
            tombol.setAttribute("aria-pressed", String(aktif));
        }
    }
    if (tombol) tombol.onclick = () => setKontrol(!controls.enabled);
    setKontrol(!kasar);


    /* =====================================================
       16. KAMERA, RESIZE, DAN ANIMASI
    ===================================================== */

    if (loading) loading.style.display = "none";

    function resize() {
        const w = wadah.clientWidth;
        const h = wadah.clientHeight;

        if (!w || !h) return;

        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }

    if (window.ResizeObserver) {
        const observer = new ResizeObserver(resize);
        observer.observe(wadah);
    } else {
        window.addEventListener("resize", resize);
    }

    let tampak = true;
    if (window.IntersectionObserver) {
        new IntersectionObserver(e => { tampak = e[0].isIntersecting; }).observe(wadah);
    }

    function animasi() {
        requestAnimationFrame(animasi);
        if (!tampak) return;
        controls.update();
        renderer.render(scene, camera);
    }

    animasi();

    console.log("LANDCHECK 360: 3D kampus berhasil dibuat.");
}


/* 17. MENJALANKAN APLIKASI */

function tampilPesan(id, teks) {
    const e = document.getElementById(id);
    if (e) { e.textContent = teks; e.hidden = false; }
}

async function mulaiAplikasi() {
    hitung();
    isiData();
    pasangToleransi();

    try {
        await siapkanChart();
        buatGrafik();
    } catch (e) {
        console.error("LANDCHECK 360 (grafik):", e);
        tampilPesan("pesanGrafik", "Grafik gagal dimuat (pustaka Chart.js memerlukan koneksi internet atau salinan lokal). Tabel dan analisis tetap berlaku.");
    }

    try {
        await siapkanThree();
        buatKampus3D();
    } catch (e) {
        console.error("LANDCHECK 360 (3D):", e);
        const l = document.getElementById("loading3D");
        if (l) l.textContent = "Model 3D gagal dimuat. Periksa koneksi internet atau salinan lokal pustaka, lalu muat ulang.";
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mulaiAplikasi);
} else {
    mulaiAplikasi();
}