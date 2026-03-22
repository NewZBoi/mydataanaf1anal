# back/app.py
from flask import Flask
from flask_cors import CORS
from basic.session import session_bp
from basic.laps import laps_bp
from basic.telemetry import telemetry_bp
from basic.race import race_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(session_bp, url_prefix='/api')
app.register_blueprint(laps_bp, url_prefix='/api')
app.register_blueprint(telemetry_bp, url_prefix='/api')
app.register_blueprint(race_bp, url_prefix='/api')

if __name__ == '__main__':
    app.run(debug=True, port=5000)