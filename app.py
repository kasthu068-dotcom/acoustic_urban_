from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.json

    sound = float(data["sound"])
    temp = float(data["temp"])

    if sound < 50 and temp < 32:
        heat = "Low"
        traffic = "Low"
        weather = "Cool"
    elif sound < 75 and temp < 38:
        heat = "Medium"
        traffic = "Medium"
        weather = "Warm"
    else:
        heat = "High"
        traffic = "High"
        weather = "Hot"

    return jsonify({
        "heat": heat,
        "traffic": traffic,
        "weather": weather
    })

if __name__ == "__main__":
    app.run(debug=True)