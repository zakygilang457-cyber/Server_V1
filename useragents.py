#!/usr/bin/env python3
# useragents.py - User-Agent List
# Author: GILZZ

import random

USER_AGENTS = [
    'Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/108.0.5359.128 Mobile Safari/537.36',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0) AppleWebKit/605.1.15 Version/16.0 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/108.0.5359.128 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/108.0.5359.128 Safari/537.36',
]

def get_random_user_agent():
    return random.choice(USER_AGENTS)