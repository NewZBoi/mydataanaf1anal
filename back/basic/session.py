# back/basic/session.py
from flask import Blueprint, jsonify, request
import fastf1

session_bp = Blueprint('session', __name__)

fastf1.Cache.enable_cache('../data')

TEAM_ORDER = {
    'mercedes': 1,
    'ferrari': 2,
    'mclaren': 3,
    'red bull': 4,
    'red bull racing': 4,
}

def get_team_priority(team_name):
    if not team_name:
        return 99
    team_lower = team_name.lower()
    for key, priority in TEAM_ORDER.items():
        if key in team_lower:
            return priority
    return 99


@session_bp.route('/events', methods=['GET'])
def get_events():
    year = request.args.get('year', type=int)
    
    if not year:
        return jsonify({'error': 'Year is required'}), 400
    
    try:
        schedule = fastf1.get_event_schedule(year)
        events = []
        
        for _, row in schedule.iterrows():
            if row['EventName'] and row['EventFormat']:
                events.append({
                    'round': int(row['RoundNumber']),
                    'name': row['EventName']
                })
        
        return jsonify(events)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@session_bp.route('/sessions', methods=['GET'])
def get_sessions():
    year = request.args.get('year', type=int)
    event = request.args.get('event', type=str)
    
    if not year or not event:
        return jsonify({'error': 'Year and event are required'}), 400
    
    try:
        event_obj = fastf1.get_event(year, event)
        event_format = event_obj['EventFormat']
        
        if event_format == 'conventional':
            sessions = ['FP1', 'FP2', 'FP3', 'Qualifying', 'Race']
        elif event_format == 'sprint_shootout':
            sessions = ['FP1', 'Qualifying', 'Sprint Shootout', 'Sprint', 'Race']
        elif event_format == 'sprint':
            sessions = ['FP1', 'Qualifying', 'FP2', 'Sprint Qualifying', 'Sprint', 'Race']
        elif event_format == 'sprint_qualifying':
            sessions = ['FP1', 'Qualifying', 'Sprint Qualifying', 'Sprint', 'Race']
        else:
            sessions = ['FP1', 'FP2', 'FP3', 'Qualifying', 'Race']
        
        return jsonify(sessions)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@session_bp.route('/drivers', methods=['GET'])
def get_drivers():
    year = request.args.get('year', type=int)
    event = request.args.get('event', type=str)
    session_name = request.args.get('session', type=str)
    
    if not year or not event or not session_name:
        return jsonify({'error': 'Year, event and session are required'}), 400
    
    try:
        session = fastf1.get_session(year, event, session_name)
        session.load(
            laps=False,
            telemetry=False,
            weather=False,
            messages=False
        )
        
        drivers = []
        
        for driver_number in session.drivers:
            try:
                driver_info = session.get_driver(driver_number)
                
                drivers.append({
                    'number': f"#{driver_number}",
                    'rawNumber': str(driver_number),
                    'abbreviation': driver_info['Abbreviation'],
                    'firstName': driver_info['FirstName'],
                    'lastName': driver_info['LastName'],
                    'fullName': driver_info['FullName'],
                    'teamName': driver_info['TeamName'],
                    'teamColor': f"#{driver_info['TeamColor']}",
                    'photoPath': f"/drivers/{driver_number}.png",
                    'teamPriority': get_team_priority(driver_info['TeamName'])
                })
            except Exception as e:
                print(f"Error getting driver {driver_number}: {e}")
                continue
        
        drivers.sort(key=lambda x: (x['teamPriority'], x['rawNumber']))
        
        return jsonify(drivers)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500