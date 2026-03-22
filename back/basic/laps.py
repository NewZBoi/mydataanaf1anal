# back/basic/laps.py
from flask import Blueprint, jsonify, request
import fastf1

laps_bp = Blueprint('laps', __name__)

fastf1.Cache.enable_cache('../data')


@laps_bp.route('/laps', methods=['GET'])
def get_laps():
    year = request.args.get('year', type=int)
    event = request.args.get('event', type=str)
    session_name = request.args.get('session', type=str)
    drivers = request.args.get('drivers', type=str)
    
    if not year or not event or not session_name or not drivers:
        return jsonify({'error': 'Year, event, session and drivers are required'}), 400
    
    driver_list = drivers.split(',')
    
    try:
        session = fastf1.get_session(year, event, session_name)
        session.load(
            laps=True,
            telemetry=False,
            weather=False,
            messages=False
        )
        
        result = {}
        
        for driver_number in driver_list:
            try:
                driver_laps = session.laps.pick_driver(driver_number)
                
                laps_data = []
                for _, lap in driver_laps.iterrows():
                    lap_time = lap['LapTime']
                    
                    if lap_time is not None and not str(lap_time) == 'NaT':
                        total_seconds = lap_time.total_seconds()
                        minutes = int(total_seconds // 60)
                        seconds = total_seconds % 60
                        lap_time_str = f"{minutes}:{seconds:06.3f}"
                    else:
                        lap_time_str = None
                    
                    laps_data.append({
                        'lapNumber': int(lap['LapNumber']),
                        'lapTime': lap_time_str,
                        'compound': lap['Compound'] if lap['Compound'] else None,
                        'isPersonalBest': bool(lap['IsPersonalBest']) if lap['IsPersonalBest'] else False
                    })
                
                result[driver_number] = laps_data
                
            except Exception as e:
                print(f"Error getting laps for driver {driver_number}: {e}")
                result[driver_number] = []
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500