# Environment Variables Setup Guide

This guide explains each environment variable and where to get the values.

## Quick Start

```bash
# Copy the example file
cp .env.example .env.local

# Edit with your values
nano .env.local  # or use your preferred editor
```

## Required Environment Variables

### 1. DATABASE_URL

**What it is**: PostgreSQL database connection string

**Where to get it**:
- **Option A (Recommended)**: [Neon](https://neon.tech) - Free serverless PostgreSQL
  1. Sign up at https://neon.tech
  2. Create a new project
  3. Copy the connection string from your dashboard
  4. Format: `postgresql://user:pass@host.neon.tech:5432/db?sslmode=require`

- **Option B**: Local PostgreSQL
  1. Install PostgreSQL locally
  2. Create a database: `createdb northflank_agent`
  3. Format: `postgresql://localhost:5432/northflank_agent`

**Example**:
```env
DATABASE_URL=postgresql://myuser:mypassword@ep-cool-name-123456.us-east-2.aws.neon.tech:5432/northflank_db?sslmode=require
```

---

### 2. ANTHROPIC_API_KEY

**What it is**: API key for Claude AI coding agent

**Where to get it**:
1. Go to [Anthropic Console](https://console.anthropic.com)
2. Sign up / Log in
3. Navigate to [API Keys](https://console.anthropic.com/account/keys)
4. Click "Create Key"
5. Copy the key (starts with `sk-ant-`)

**Important**: 
- Keep this secret! Never commit it to git
- Free tier available for testing
- Check pricing at https://anthropic.com/pricing

**Example**:
```env
ANTHROPIC_API_KEY=sk-ant-api03-abcd1234efgh5678ijkl9012mnop3456qrst7890uvwx1234yzab5678cdef9012
```

---

### 3. NORTHFLANK_API_TOKEN

**What it is**: API token for deploying to Northflank

**Where to get it**:
1. Sign up at [Northflank](https://northflank.com)
2. Log in to [Northflank App](https://app.northflank.com)
3. Go to Settings → [API](https://app.northflank.com/settings/api)
4. Click "Create API Token"
5. Give it a name (e.g., "Coding Agent")
6. Select permissions (recommended: Full access for development)
7. Copy the token (starts with `nf_`)

**Important**:
- Keep this secret! It has full access to your Northflank account
- Free tier includes $5/month credit
- Check pricing at https://northflank.com/pricing

**Example**:
```env
NORTHFLANK_API_TOKEN=nf_abcd1234efgh5678ijkl9012mnop3456qrst7890uvwx
```

---

### 4. NEXTAUTH_URL

**What it is**: The URL where your app runs

**Values**:
- **Development**: `http://localhost:3000`
- **Production**: Your actual domain (e.g., `https://myapp.com`)

**Example**:
```env
# Development
NEXTAUTH_URL=http://localhost:3000

# Production
NEXTAUTH_URL=https://northflank-agent.vercel.app
```

---

### 5. NEXTAUTH_SECRET

**What it is**: Secret key for encrypting JWT tokens

**How to generate**:
```bash
# Method 1: OpenSSL (recommended)
openssl rand -base64 32

# Method 2: Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Method 3: Online (use only for development)
# Visit: https://generate-secret.vercel.app/32
```

**Important**:
- Use a different secret for development and production
- Never share or commit this to git
- If compromised, generate a new one (will invalidate all sessions)

**Example**:
```env
NEXTAUTH_SECRET=Xk8mQ2p9L3vW7nR4sY1tA6bC5dE0fG8hI9jK2lM3nO4=
```

---

### 6. NODE_ENV

**What it is**: Application environment

**Values**:
- `development` - Local development with hot reload
- `production` - Production build with optimizations
- `test` - Running tests

**Default**: `development`

**Example**:
```env
NODE_ENV=development
```

---

## Complete .env.local Example

```env
# Database
DATABASE_URL=postgresql://myuser:mypass@ep-cool-123.neon.tech:5432/mydb?sslmode=require

# Anthropic
ANTHROPIC_API_KEY=sk-ant-api03-abc123def456ghi789jkl012mno345pqr678stu901vwx234yz

# Northflank
NORTHFLANK_API_TOKEN=nf_abc123def456ghi789jkl012mno345pqr678

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=Xk8mQ2p9L3vW7nR4sY1tA6bC5dE0fG8hI9jK2lM3nO4=

# App
NODE_ENV=development
```

---

## Verification Checklist

After setting up your `.env.local`, verify:

- [ ] File is named exactly `.env.local` (not `.env` or `env.local`)
- [ ] All required variables are present
- [ ] No quotes around values (unless they contain spaces)
- [ ] No trailing spaces
- [ ] Database URL includes `?sslmode=require` for Neon
- [ ] API keys are not placeholder values
- [ ] File is in the project root (same directory as `package.json`)

## Testing Your Setup

```bash
# Install dependencies
npm install

# Test database connection
npm run db:push

# Should see: ✓ Database schema pushed successfully

# Start the app
npm run dev

# Should see: ✓ Ready on http://localhost:3000
```

## Troubleshooting

### Database Connection Fails

**Error**: "Connection refused" or "Connection timeout"

**Solutions**:
1. Check DATABASE_URL is correct
2. If using Neon, ensure `?sslmode=require` is at the end
3. Check firewall/network settings
4. Verify database is running

### Anthropic API Errors

**Error**: "Invalid API key" or "Authentication failed"

**Solutions**:
1. Verify key starts with `sk-ant-`
2. Check for typos or extra spaces
3. Ensure you copied the full key
4. Check your API quota at console.anthropic.com

### Northflank API Errors

**Error**: "Unauthorized" or "Invalid token"

**Solutions**:
1. Verify token starts with `nf_`
2. Check token has correct permissions
3. Token might have expired - create a new one
4. Check your Northflank account is active

### App Won't Start

**Error**: "Environment variable is not set"

**Solutions**:
1. Ensure file is named `.env.local` not `.env`
2. Restart the dev server: `Ctrl+C` then `npm run dev`
3. Check all required variables are present
4. Remove any comments on the same line as values

---

## Security Best Practices

✅ **DO**:
- Use different secrets for dev and production
- Store production secrets in your hosting platform's env vars
- Rotate API keys periodically
- Use `.env.local` for local development

❌ **DON'T**:
- Commit `.env.local` to git (it's in `.gitignore`)
- Share your API keys with anyone
- Use production keys in development
- Store secrets in the code

---

## Production Deployment

When deploying to production (Vercel, Northflank, etc.):

1. **Don't** use `.env.local` in production
2. **Do** set environment variables in your hosting platform:
   - **Vercel**: Project Settings → Environment Variables
   - **Northflank**: Service → Environment Variables
   - **Other**: Use their respective dashboards

3. **Remember** to update:
   - `NEXTAUTH_URL` to your production domain
   - `NODE_ENV` to `production`
   - Generate a new `NEXTAUTH_SECRET` for production

---

## Need Help?

- Check [SETUP.md](./SETUP.md) for full setup instructions
- See [README.md](./README.md) for detailed documentation
- Review [Troubleshooting](#troubleshooting) section above

---

**Your .env.local file is ready!** 🎉

Run `npm run dev` and start building!

