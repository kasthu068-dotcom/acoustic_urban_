// ================= SOUND DETECTION =================

let currentSound = 0;

function startMic() {
    navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
            const audioContext = new AudioContext();
            const analyser = audioContext.createAnalyser();
            const mic = audioContext.createMediaStreamSource(stream);

            mic.connect(analyser);
            analyser.fftSize = 256;

            const dataArray = new Uint8Array(analyser.frequencyBinCount);

            function detectSound() {
                analyser.getByteFrequencyData(dataArray);
                let sum = 0;

                for (let i = 0; i < dataArray.length; i++) {
                    sum += dataArray[i];
                }

                currentSound = Math.round(sum / dataArray.length);

                document.getElementById("soundText").innerText =
                    "🔊 Sound Level: " + currentSound + " dB";

                requestAnimationFrame(detectSound);
            }

            detectSound();
        })
        .catch(err => {
            alert("Microphone permission allow pannunga ❌");
        });
}


// ================= ANALYZE FUNCTION =================

function analyze() {
    const temp = document.getElementById("temp").value;

    fetch("/analyze", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            sound: currentSound,
            temp: temp
        })
    })
    .then(res => res.json())
    .then(data => {

        document.getElementById("heat").innerText =
            "🔥 Heat Level: " + data.heat;

        document.getElementById("traffic").innerText =
            "🚦 Traffic: " + data.traffic;

        document.getElementById("weather").innerText =
            "🌤️ Weather: " + data.weather;

        // 👇 MAP MARKER UPDATE
        if (heatMarker) {
            map.removeLayer(heatMarker);
        }

        heatMarker = L.circleMarker(
            map.getCenter(),
            {
                radius: 15,
                color: getHeatColor(data.heat),
                fillColor: getHeatColor(data.heat),
                fillOpacity: 0.8
            }
        ).addTo(map)
         .bindPopup(
            "Heat: " + data.heat +
            "<br>Traffic: " + data.traffic +
            "<br>Weather: " + data.weather
         )
         .openPopup();
    });
}


// ================= MAP SETUP (ADD HERE ONLY) =================

// Default map (India center)
var map = L.map('map').setView([11.0168, 76.9558], 7);

// Map tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

// Marker reference
var heatMarker = null;

// Heat color based on level
function getHeatColor(level) {
    if (level === "High") return "red";
    if (level === "Medium") return "orange";
    return "green";
}