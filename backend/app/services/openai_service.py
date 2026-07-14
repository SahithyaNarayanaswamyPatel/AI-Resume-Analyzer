import os
from dotenv import load_dotenv
from openai import OpenAI

# ✅ Load .env variables
load_dotenv()
api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    raise ValueError("OPENAI_API_KEY is not set in environment or .env file.")

# ✅ Initialize OpenAI client
client = OpenAI(api_key=api_key)

def remove_backslashes(text: str) -> str:
    return text.replace('\\"', '"').replace('\\n', '').replace('\\', '')

def generate_portfolio_from_resume_openai(resume_text: str):
    prompt = f"""
You are a seasoned HTML and CSS developer specializing in elegant, professional portfolios.

Using the resume content below, generate a fully self-contained, dignified HTML portfolio page.

🎨 Design Instructions:
- Use clean, semantic HTML5 structure
- Apply minimalist CSS with professional fonts like 'Segoe UI', 'Helvetica Neue', or 'Roboto'
- Use a neutral, formal color palette: soft whites, grays, and muted blues
- Ensure proper spacing, alignment, and responsive layout
- No JavaScript, frameworks, or external imports — pure HTML & CSS only

📋 Required Sections:
1. Header — Full Name & Professional Title
2. About — Brief summary or professional statement
3. Skills — List of categorized technical and soft skills
4. Projects — Titles, roles, and brief descriptions (highlight key technologies)
5. Experience — Job title, company, duration, and key achievements (bulleted)
6. Education — Degree, university, and graduation year
7. Contact — Show email and LinkedIn if available

📌 Output Format:
- Wrap the ENTIRE HTML (including <html>, <head>, <style>, <body>) in backticks (```)
- No explanations, no markdown, no escaping (no \\n or \\\")
- Ensure it's ready to be saved as an `.html` file and opened directly

Resume:
{resume_text}
"""

    try:
        completion = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You are a portfolio website content generator."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
            max_tokens=3500
        )

        content = completion.choices[0].message.content
        print(content)

        # ✅ Extract JSX only if it's inside ``` ```
        if "```" in content:
            content = content.split("```")[1]

        # ✅ Final clean-up (remove any escaped characters)
        cleaned_jsx = content.replace("\\n", "").replace("\\", "").replace("\n", "").strip()
        cleaned_jsx = remove_backslashes(cleaned_jsx)
        # print(cleaned_jsx)
        return cleaned_jsx

    except Exception as e:
        return {
            "error": "Failed to get response from OpenAI",
            "exception": str(e)
        }
