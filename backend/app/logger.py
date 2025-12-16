import logging
from logging.handlers import RotatingFileHandler
import os

# Create a logs directory if it doesn't exist
if not os.path.exists("logs"):
    os.makedirs("logs")

# Log file path
LOG_FILE = "logs/todolist.log"

# Logger configuration
logger = logging.getLogger("todolist_logger")
logger.setLevel(logging.INFO)  # Minimum level to capture

# File handler with rotation (max 5 MB per file, keep 5 backups)
file_handler = RotatingFileHandler(LOG_FILE, maxBytes=5*1024*1024, backupCount=5)
file_handler.setLevel(logging.INFO)

# Console handler (optional, also prints logs to console)
console_handler = logging.StreamHandler()
console_handler.setLevel(logging.INFO)

# Log format
formatter = logging.Formatter(
    fmt="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S"
)

file_handler.setFormatter(formatter)
console_handler.setFormatter(formatter)

# Add handlers to logger
logger.addHandler(file_handler)
logger.addHandler(console_handler)