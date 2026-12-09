import os
from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", ".env"))
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3.3-70b-instruct:free")
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./deep_research.db")
CONTACT_EMAIL = os.getenv("CONTACT_EMAIL", "")
