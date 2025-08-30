export const {
  PORT = 4000,
  SALT_ROUNDS = 10,
  JWT_SECRET = 'this-is-a-secret-key-almost-very-long-string-for-jwt',
  DATABASE_URL,
  NODE_ENV = 'development'
} = process.env

export const DATABASE_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'social_chat_db',
}