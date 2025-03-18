import jwt
import os

SECRET_KEY = os.getenv('JWT_SECRET_KEY')

def create_token(payload):
    return jwt.encode(payload, SECRET_KEY, algorithm='HS256')

# Example usage
if __name__ == "__main__":
    token = create_token({'user_id': 'exampleUserId'})
    print("Generated JWT:", token)