# back/basic/telemetry.py
from flask import Blueprint, jsonify, request
import fastf1

telemetry_bp = Blueprint('telemetry', __name__)

fastf1.Cache.enable_cache('../data')


@telemetry_bp.route('/telemetry', methods=['POST'])
def get_telemetry():
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'Request body is required'}), 400
    
    year = data.get('year')
    event = data.get('event')
    session_name = data.get('session')
    driver_laps = data.get('driverLaps')
    
    if not year or not event or not session_name or not driver_laps:
        return jsonify({'error': 'Year, event, session and driverLaps are required'}), 400
    
    try:
        session = fastf1.get_session(year, event, session_name)
        session.load(
            laps=True,
            telemetry=True,
            weather=False,
            messages=False
        )
        
        result = {}
        
        for driver_number, lap_numbers in driver_laps.items():
            result[driver_number] = {}
            
            for lap_number in lap_numbers:
                try:
                    lap = session.laps.pick_driver(driver_number).pick_lap(lap_number)
                    telemetry = lap.get_telemetry()
                    
                    result[driver_number][lap_number] = {
                        'speed': telemetry['Speed'].tolist(),
                        'throttle': telemetry['Throttle'].tolist(),
                        'brake': telemetry['Brake'].tolist(),
                        'gear': telemetry['nGear'].tolist(),
                        'rpm': telemetry['RPM'].tolist(),
                        'drs': telemetry['DRS'].tolist(),
                        'distance': telemetry['Distance'].tolist(),
                        'time': [t.total_seconds() if hasattr(t, 'total_seconds') else float(t) / 1e9 for t in telemetry['Time']]
                    }
                    
                except Exception as e:
                    print(f"Error getting telemetry for driver {driver_number} lap {lap_number}: {e}")
                    result[driver_number][lap_number] = None
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500