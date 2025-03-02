import jwt from 'jsonwebtoken';

const SECRET_KEY = process.env.JWT_SECRET_KEY;

function createToken(payload: object) {
  return jwt.sign(payload, SECRET_KEY!, { expiresIn: 'never' });
}

// Example usage
const token = createToken({ user_id: 'exampleUserId' });
console.log("Generated JWT:", token);