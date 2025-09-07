import functions_framework
from flask import jsonify, request, redirect
import requests
import os

GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.environ.get("GOOGLE_CLIENT_SECRET")

if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
    raise RuntimeError("Missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET env vars")

# Google OAuth credentials
GOOGLE_CONFIG = {
    'client_id': GOOGLE_CLIENT_ID,
    'client_secret': GOOGLE_CLIENT_SECRET,
    'redirect_uri': 'https://crm-akcent.web.app/api/google/oauth/callback',
    'scopes': [
        'https://www.googleapis.com/auth/drive.readonly',
        'https://www.googleapis.com/auth/spreadsheets'
    ]
}

@functions_framework.http
def google_oauth(request):
    """Google OAuth handler for Firebase Functions"""
    
    # Set CORS headers
    if request.method == 'OPTIONS':
        headers = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Access-Control-Max-Age': '3600'
        }
        return ('', 204, headers)
    
    headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    }
    
    path = request.path
    method = request.method
    
    # Handle different OAuth endpoints
    if path == '/api/google/oauth/url' and method == 'GET':
        return handle_oauth_url(request, headers)
    elif path == '/api/google/oauth/callback' and method == 'GET':
        return handle_oauth_callback(request, headers)
    elif path == '/api/google/account' and method == 'GET':
        return handle_account_status(request, headers)
    elif path == '/api/google/debug' and method == 'GET':
        return handle_debug(request, headers)
    else:
        return jsonify({'error': 'Endpoint not found'}), 404, headers

def handle_oauth_url(request, headers):
    """Generate OAuth URL"""
    try:
        user_id = request.args.get('userId', 'demo-user-123')
        
        # Build OAuth URL
        auth_url = (
            'https://accounts.google.com/o/oauth2/v2/auth?'
            f'client_id={GOOGLE_CONFIG["client_id"]}&'
            f'redirect_uri={GOOGLE_CONFIG["redirect_uri"]}&'
            'response_type=code&'
            'access_type=offline&'
            'prompt=consent&'
            'include_granted_scopes=true&'
            f'scope={" ".join(GOOGLE_CONFIG["scopes"])}&'
            f'state={user_id}'
        )
        
        return jsonify({'url': auth_url}), 200, headers
    except Exception as e:
        return jsonify({'error': str(e)}), 500, headers

def handle_oauth_callback(request, headers):
    """Handle OAuth callback"""
    try:
        code = request.args.get('code')
        state = request.args.get('state')
        
        if not code or not state:
            return redirect('https://crm-akcent.web.app/settings?google=error&message=Missing+parameters')
        
        # Exchange code for tokens
        token_url = 'https://oauth2.googleapis.com/token'
        token_data = {
            'client_id': GOOGLE_CONFIG['client_id'],
            'client_secret': GOOGLE_CONFIG['client_secret'],
            'code': code,
            'grant_type': 'authorization_code',
            'redirect_uri': GOOGLE_CONFIG['redirect_uri']
        }
        
        response = requests.post(token_url, data=token_data)
        if response.status_code != 200:
            return redirect('https://crm-akcent.web.app/settings?google=error&message=Token+exchange+failed')
        
        tokens = response.json()
        
        # Get user info
        user_info = get_user_info(tokens['access_token'])
        
        # Redirect back to CRM with success
        return redirect(
            f'https://crm-akcent.web.app/settings?google=success&userId={state}&email={user_info.get("email", "unknown")}'
        )
        
    except Exception as e:
        return redirect(f'https://crm-akcent.web.app/settings?google=error&message={str(e)}')

def handle_account_status(request, headers):
    """Get account status"""
    try:
        user_id = request.args.get('userId', 'demo-user-123')
        
        # For now, return not connected (you can implement token storage later)
        return jsonify({
            'connected': False,
            'message': 'Google аккаунт не подключен',
            'userId': user_id
        }), 200, headers
    except Exception as e:
        return jsonify({'error': str(e)}), 500, headers

def handle_debug(request, headers):
    """Debug endpoint"""
    return jsonify({
        'clientId': GOOGLE_CONFIG['client_id'],
        'redirect': GOOGLE_CONFIG['redirect_uri'],
        'clientSecretSet': bool(GOOGLE_CONFIG['client_secret']),
        'scopes': GOOGLE_CONFIG['scopes'],
        'message': '✅ Google OAuth настроен для Firebase Functions!',
        'projectId': 'crm-akcent',
        'database': 'Firebase Functions (in-memory)',
        'note': 'API работает через Firebase Functions'
    }), 200, headers

def get_user_info(access_token):
    """Get user info from Google"""
    try:
        headers = {'Authorization': f'Bearer {access_token}'}
        response = requests.get('https://www.googleapis.com/oauth2/v2/userinfo', headers=headers)
        if response.status_code == 200:
            return response.json()
    except:
        pass
    return {'email': 'unknown@example.com', 'name': 'Unknown User'}