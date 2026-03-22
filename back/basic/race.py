# back/basic/race.py
from flask import Blueprint, jsonify, request
import fastf1

race_bp = Blueprint('race', __name__)

fastf1.Cache.enable_cache('../data')


@race_bp.route('/race', methods=['POST'])
def get_race_data():
    data = request.get_json()
    
    if not data:
        return jsonify({'error': 'Request body is required'}), 400
    
    year = data.get('year')
    event = data.get('event')
    session_name = data.get('session')
    drivers = data.get('drivers')
    
    if not year or not event or not session_name or not drivers:
        return jsonify({'error': 'Year, event, session and drivers are required'}), 400
    
    try:
        session = fastf1.get_session(year, event, session_name)
        session.load(
            laps=True,
            telemetry=False,
            weather=False,
            messages=False
        )
        
        result = {}
        
        for driver_number in drivers:
            try:
                driver_laps = session.laps.pick_driver(driver_number)
                
                laps_data = []
                for _, lap in driver_laps.iterrows():
                    # Lap time
                    lap_time = lap['LapTime']
                    if lap_time is not None and str(lap_time) != 'NaT':
                        total_seconds = lap_time.total_seconds()
                        minutes = int(total_seconds // 60)
                        seconds = total_seconds % 60
                        lap_time_str = f"{minutes}:{seconds:06.3f}"
                    else:
                        lap_time_str = None
                    
                    # Sector 1
                    sector1 = lap['Sector1Time']
                    if sector1 is not None and str(sector1) != 'NaT':
                        sector1_str = f"{sector1.total_seconds():.3f}"
                    else:
                        sector1_str = None
                    
                    # Sector 2
                    sector2 = lap['Sector2Time']
                    if sector2 is not None and str(sector2) != 'NaT':
                        sector2_str = f"{sector2.total_seconds():.3f}"
                    else:
                        sector2_str = None
                    
                    # Sector 3
                    sector3 = lap['Sector3Time']
                    if sector3 is not None and str(sector3) != 'NaT':
                        sector3_str = f"{sector3.total_seconds():.3f}"
                    else:
                        sector3_str = None
                    
                    laps_data.append({
                        'lapNumber': int(lap['LapNumber']),
                        'lapTime': lap_time_str,
                        'sector1': sector1_str,
                        'sector2': sector2_str,
                        'sector3': sector3_str,
                        'compound': lap['Compound'] if lap['Compound'] else None,
                        'tyreLife': int(lap['TyreLife']) if lap['TyreLife'] and str(lap['TyreLife']) != 'nan' else None,
                        'trackStatus': lap['TrackStatus'] if lap['TrackStatus'] else None,
                        'pitIn': bool(lap['PitInTime'] is not None and str(lap['PitInTime']) != 'NaT'),
                        'pitOut': bool(lap['PitOutTime'] is not None and str(lap['PitOutTime']) != 'NaT'),
                        'isPersonalBest': bool(lap['IsPersonalBest']) if lap['IsPersonalBest'] else False
                    })
                
                result[driver_number] = laps_data
                
            except Exception as e:
                print(f"Error getting race data for driver {driver_number}: {e}")
                result[driver_number] = []
        
        return jsonify(result)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500