from app.core.security import get_password_hash

try:
    h = get_password_hash("test")
    print(f"Hash: {h}")
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
