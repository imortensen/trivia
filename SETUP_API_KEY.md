# Setting Up Your OpenAI API Key

To use the LLM-powered question generation, you need an OpenAI API key.

## Quick Setup

### 1. Get an API Key

Visit: https://platform.openai.com/api-keys

- Sign up or log in to OpenAI
- Click "Create new secret key"
- Copy the key (starts with `sk-`)

### 2. Create `.env` File

```bash
cd backend
cp .env.example .env
```

### 3. Add Your API Key

Edit `backend/.env` and replace the placeholder:

```env
OPENAI_API_KEY=sk-your-actual-api-key-here
```

### 4. Test It Works

```bash
cd backend
npm run test:llm
```

You should see:
```
🧪 Testing LLM Service...

1️⃣ Checking API key configuration...
✅ API key found

2️⃣ Getting supported categories...
✅ Found 14 categories

3️⃣ Generating 3 test questions about Science...
🤖 Generating 3 questions for category: Science
✅ Successfully generated 3 questions

📝 Generated Questions:
[Questions will appear here]

🎉 All LLM service tests passed!
```

## Important Notes

- **Keep your API key secret** - Never commit `.env` files to git
- **API costs** - Each question generation uses OpenAI tokens (costs money)
- **Rate limits** - OpenAI has rate limits on API calls
- **Model** - Currently using `gpt-4o-mini` (fast and cost-effective)

## Troubleshooting

### "OPENAI_API_KEY not found"
- Make sure you created the `.env` file in the `backend/` directory
- Check that the file is named exactly `.env` (not `.env.txt`)
- Verify the API key starts with `sk-`

### "Invalid API key"
- Check for extra spaces or quotes around the key
- Make sure you copied the complete key
- Verify the key is active in your OpenAI dashboard

### "Rate limit exceeded"
- Wait a few minutes before trying again
- Check your OpenAI usage limits
- Consider upgrading your OpenAI plan

## Cost Estimation

Using `gpt-4o-mini`:
- ~$0.15 per 1M input tokens
- ~$0.60 per 1M output tokens
- Generating 10 questions ≈ $0.001-0.003 (very cheap!)

## Alternative: Use Claude Instead

If you prefer Anthropic Claude, you can modify `llmService.js` to use their API instead. Both work great for trivia generation!

---

**Ready?** Once your API key is set up, run `npm run test:llm` to verify everything works!


