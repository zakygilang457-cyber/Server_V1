#!/usr/bin/env python3
# utils.py - Utility Functions
# Author: GILZZ

import random
import re
import requests
import string

def normalize(number):
    number = re.sub(r'[^0-9]', '', str(number))
    if number.startswith('0'):
        return '62' + number[1:]
    if number.startswith('62'):
        return number
    return number

def fmt_08(number):
    number = str(number).replace('+', '').replace('-', '').replace(' ', '')
    if number.startswith('62'):
        return '0' + number[2:]
    return number

def fmt_plus(number):
    number = str(number).replace('+', '').replace('-', '').replace(' ', '')
    if number.startswith('0'):
        return '+62' + number[1:]
    if number.startswith('62'):
        return '+' + number
    return '+' + number

def fmt_nocode(number):
    number = str(number).replace('+', '').replace('-', '').replace(' ', '')
    if number.startswith('62'):
        return number[2:]
    if number.startswith('0'):
        return number[1:]
    return number

def fmt_phone_only(number):
    return ''.join(filter(str.isdigit, str(number)))

def get_public_ip():
    try:
        response = requests.get('https://api.ipify.org', timeout=5)
        if response.status_code == 200:
            return response.text.strip()
    except:
        pass
    return f"{random.randint(1,255)}.{random.randint(0,255)}.{random.randint(0,255)}.{random.randint(0,255)}"

def get_random_user_agent():
    user_agents = [
        'Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/108.0.5359.128 Mobile Safari/537.36',
        'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0) AppleWebKit/605.1.15 Version/16.0 Mobile/15E148 Safari/604.1',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/108.0.5359.128 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/108.0.5359.128 Safari/537.36',
    ]
    return random.choice(user_agents)

def extract_csrf(html):
    import re
    match = re.search(r'<meta\s+name="csrf-token"\s+content="([^"]+)"', html)
    if match:
        return match.group(1)
    match = re.search(r'<input\s+type="hidden"\s+name="_csrf"\s+value="([^"]+)"', html)
    if match:
        return match.group(1)
    match = re.search(r'<input\s+type="hidden"\s+name="_token"\s+value="([^"]+)"', html)
    if match:
        return match.group(1)
    return None

def get_headers_with_random_ua():
    return {
        'User-Agent': get_random_user_agent(),
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
    }