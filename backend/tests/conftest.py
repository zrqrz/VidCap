from __future__ import annotations

import os
import sys
from pathlib import Path

# Ensure the `app` package is importable when running pytest from any cwd.
_BACKEND_ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(_BACKEND_ROOT))

# Disable rate limiting in tests by raising the threshold sharply.
os.environ.setdefault("INFO_RATE_LIMIT", "1000/minute")
os.environ.setdefault("PROXY_RATE_LIMIT", "1000/minute")
