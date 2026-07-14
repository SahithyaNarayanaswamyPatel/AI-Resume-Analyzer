import gspread
from google.oauth2.service_account import Credentials
from datetime import datetime
import pytz
import uuid
from gspread_formatting import CellFormat, Color, format_cell_range

SHEET_CREDS_PATH = "app/sheets_secret.json"
SHEET_NAME = "ResumeAnalyserLogs"

RED = Color(red=1.0, green=0.8, blue=0.8)
PURPLE = Color(red=0.9, green=0.8, blue=1.0)
GREEN = Color(red=0.8, green=1.0, blue=0.8)

def log_request_to_sheet(method, url, headers, body, status_code, response, email=None, role=None, error=None):
    try:
        scope = [
            "https://spreadsheets.google.com/feeds",
            "https://www.googleapis.com/auth/drive",
            "https://www.googleapis.com/auth/spreadsheets"
        ]
        creds = Credentials.from_service_account_file(SHEET_CREDS_PATH, scopes=scope)
        client = gspread.authorize(creds)
        sheet = client.open(SHEET_NAME).sheet1

        cest = pytz.timezone('Europe/Paris')
        timestamp = datetime.now(cest).strftime("%Y-%m-%d %H:%M:%S")

        request_id = str(uuid.uuid4())
        error_str = str(error) if error else ""

        # ✅ Append the row first
        sheet.append_row([
            timestamp,
            request_id,
            method,
            url,
            str(headers),
            str(body),
            status_code,
            str(response),
            error_str
        ])

        # ✅ Calculate row index after append
        row_index = len(sheet.get_all_values())

        format_color = None
        if status_code == 500:
            format_color = RED
        elif status_code == 404:
            format_color = PURPLE
        elif status_code in [200, 201]:
            format_color = GREEN

        # ✅ Apply color directly (no batch updater needed)
        if format_color:
            fmt = CellFormat(backgroundColor=format_color)
            format_cell_range(sheet, f"A{row_index}:I{row_index}", fmt)

    except Exception as e:
        print("❌ Failed to log to Google Sheet:")
        import traceback
        traceback.print_exc()
