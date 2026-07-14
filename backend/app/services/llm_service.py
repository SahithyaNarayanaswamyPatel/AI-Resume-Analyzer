import ollama
from llama_cpp import Llama
import json
import os

def generate_improved_sections_with_llm(resume_text, job_text, matching_terms):
    prompt = f"""
[INST]
You are an expert resume editor.

Your job is to review the resume in the context of the job description and suggest improvements to specific sections that can boost ATS alignment and score.

✅ Focus on the following:
- Reinforce and elevate the **already matched keywords** by making them more prominent (e.g., through placement, quantifiable impact, clearer formatting).
- Improve clarity, formatting, action-driven language, and structure of sections like **Professional Summary, Skills, Experience, Education**, etc.
- DO NOT ADD SKILLS THAT ARE NOT THERE IN THE RESUME JUST TO INCREASE THE SIMILARITY / ATS SCORES

Here are some context terms:
- Matching Keywords: {', '.join(matching_terms)}

Respond strictly in this valid JSON format:
[
  {{
    "sectionName": "Relevant section name",
    "suggestion": "Relevant suggestion"
  }},
  ...
]

Rules:
- JSON only: no commentary, no explanation outside the array.
- Double quotes for keys and values. No trailing commas.
- Suggestions should be concise, specific, and actionable.
- Do NOT recommend adding any missing keywords.

Resume Text:
{resume_text[:5000]}

Job Description:
{job_text[:2500]}
[/INST]
"""
    response = ollama.chat(
        model='llama3.2:latest',
        messages=[{"role": "user", "content": prompt}]
    )
    return response['message']['content']


def generate_ats_score_and_improvements(resume_text, job_text, matching_terms):
    prompt = f"""
[INST]
You are an ATS optimization expert.

Your task is to analyze the given Resume and Job Description and suggest specific improvements to increase the overall ATS score. The score depends on multiple factors like:
- Semantic similarity between resume and job description
- Keyword matching (especially presence of relevant skills and terms)
- Structure and section clarity (like Experience, Skills, Education)
- Action-oriented language (impact verbs)
- Strictly NO missingTerms to be suggested
- Clean formatting and readability
- DO NOT ADD SKILLS THAT ARE NOT THERE IN THE RESUME JUST TO INCREASE THE SIMILARITY / ATS SCORES

Use the following instructions:

1. 🔍 Focus on **strengthening the resume using the already matched terms**. Make them more prominent, quantifiable, or strategically placed (e.g., bullet points, early in sections).
2. ❌ Do **NOT suggest adding** any of the missing keywords listed below.
3. ✅ Suggest structural, formatting, or phrasing improvements to boost the ATS score holistically.
4. 🧠 Use formatting tips, resume best practices, or improvements in summary/experience wording that could help.

Here are the matched and missing terms:
- Matching Keywords: {', '.join(matching_terms)}


Return your output strictly in this JSON format:
{{
  "atsScore": <integer between 0 and 100>,
  "improvements": [
    "improvement 1",
    "improvement 2",
    ...
  ]
}}

Rules:
- Do NOT explain anything outside the JSON object.
- Only valid JSON output.
- Do NOT recommend adding missing terms.

Resume Text:
{resume_text[:4000]}

Job Description:
{job_text[:2500]}
[/INST]
"""
    try:
        response = ollama.chat(
            model='llama3.2:latest',
            messages=[{"role": "user", "content": prompt}]
        )
        return json.loads(response['message']['content'])
    except Exception as e:
        print("❌ LLM ATS score/improvements generation error:", str(e))
        return {
            "atsScore": 0,
            "improvements": []
        }

def generate_questions_from_topics(topics: list[str]) -> list[dict]:
    joined_topics = ", ".join(topics)
    print("📚 Generating questions on topics:", joined_topics)

    prompt = f"""
[INST]
You are a technical interviewer.

Based on the following topics: {joined_topics}, generate a minimum of 5 - 7 technical interview questions.
Some questions can be descriptive, and some can be multiple choice (MCQ).

Ask Low, medium and high level questions spread uniformly

For MCQs, include options labeled optionA, optionB, optionC, optionD.

Respond strictly in this JSON format:
[
  {{
    "questionType" : "mcq",
    "question": " Question here ",
    "optionA": "option",
    "optionB": "option",
    "optionC": "option",
    "optionD": "option"
  }},
  {{
    "questionType" : "descriptive",
    "question": "Descriptive question"
  }},
  ...
]
Ensure the JSON is valid with double quotes and no trailing commas.
It should give response exactly in the above format. No extra characters
[/INST]
"""

    try:
        response = ollama.chat(
            model='llama3.2:latest',
            messages=[{"role": "user", "content": prompt}]
        )

        return json.loads(response['message']['content'])

    except Exception as e:
        print("❌ LLM parsing error:", str(e))
        return [{"question": f"What is {topics[0]}?" if topics else "Tell me about yourself"}]



def evaluate_answers_with_resume(resume_text, answers, job_text):
    """
    Feeds resume text + submitted answers + job description to LLM for detailed evaluation.
    Returns parsed strict JSON output.
    """
    formatted_answers = ""
    for idx, ans in enumerate(answers, start=1):
        formatted_answers += f"Q{idx}: {ans.get('questionType')} : Q{idx}: {ans.get('question')}\nA{idx}: {ans.get('answer')}\n\n"

    prompt = f"""
[INST]
You are an experienced technical interviewer and ATS evaluator.

Analyze the following:

1. Candidate's Resume:
{resume_text[:5000]}

2. Job Description:
{job_text[:2000]}

3. Candidate's Answers:
{formatted_answers}

Evaluation Instructions:

- For each question:
  - Identify if the question is MCQ or Descriptive.
  - Evaluate the answer:
    - Mark it as "Correct", "Incorrect", or "Partial".
    - Write a short evaluation (what was good or missing).
- Count:
  - Total correct answers
  - Total partial answers
  - Total incorrect answers
- Then provide:
  - Overall strengths (bullet points)
  - Overall weaknesses (bullet points)
  - Job relevant score (out of 100)
  - Overall communication/technical score (out of 100)
  - Final 1-paragraph summary

Respond STRICTLY in valid JSON format ONLY, like:

{{
    "answerEvaluations": [
        {{
            "question": "question full input",
            "answer" : "full answer input",
            "questionType": "MCQ" or "Descriptive",
            "correctness": "Correct" or "Incorrect" or "Partial",
            "evaluation": "Short evaluation"
        }},
        ...
    ],
    "counts": {{
        "correct": number,
        "partial": number,
        "incorrect": number
    }},
    "overallScore": 0-100,
    "finalSummary": "short paragraph"
}}

Only pure JSON. No extra explanations. No characters outside JSON. Make sure that the JSON is correctly formatted, including escaping all special characters.
[/INST]
"""

    try:
        response = ollama.chat(
            model='llama3.2:latest',
            messages=[{"role": "user", "content": prompt}]
        )

        raw_output = response['message']['content']
        # Sanitize output to remove invalid characters or non-JSON parts
        raw_output = raw_output.strip()  # Remove extra spaces and newlines

        # Make sure the response is in valid JSON format
        if not raw_output.startswith("{") or not raw_output.endswith("}"):
            raise ValueError("Invalid JSON response format")

        # Parse the output to a Python dictionary
        parsed_output = json.loads(raw_output)  # ✅ Immediately parse to dict

        return parsed_output

    except json.JSONDecodeError as je:
        print("❌ JSON parsing error:", str(je))
        return None

    except Exception as e:
        print("❌ LLM evaluation error:", str(e))
        return None

# MODEL_PATH = os.path.abspath(
#     os.path.join(os.path.dirname(__file__), "..", "..", "models", "codellama-7b-instruct.Q4_K_M.gguf")
# )

# llm = Llama(
#     model_path=MODEL_PATH,
#     n_ctx=4096,
#     n_threads=4,  # adjust for your CPU cores
#     temperature=0.3,
#     top_p=0.9
# )

# def generate_portfolio_from_resume(resume_text: str):
#     prompt = f"""
# [INST]
# You are a portfolio generator.

# Given this resume, return portfolio content as valid JSON in the following format:

# {{
#   "name": "Full Name",
#   "title": "Job Title",
#   "summary": "Brief summary...",
#   "skills": ["Skill1", "Skill2"],
#   "projects": [
#     {{
#       "title": "Project Name",
#       "description": "What it does...",
#       "techStack": ["React", "Flask"]
#     }}
#   ]
# }}

# Rules:
# - Output ONLY valid JSON.
# - Do not include markdown or explanations.
# - Use double quotes around keys and values.
# - Do not add any commentary or [INST] markers.

# Resume:
# {resume_text}
# [/INST]
# """

#     response = llm(prompt, max_tokens=1024, stop=["</s>"])
#     content = response["choices"][0]["text"]

#     # Try extracting valid JSON
#     try:
#         first = content.find("{")
#         last = content.rfind("}")
#         json_text = content[first:last + 1]
#         parsed = json.loads(json_text)
#         return parsed
#     except Exception as e:
#         return {
#             "error": "Failed to parse JSON from model output",
#             "raw_output": content,
#             "exception": str(e)
#         }


# if __name__ == "__main__":
#     with open("resume.txt", "r") as file:
#         resume = file.read()

#     result = generate_portfolio_from_resume(resume)
#     print(json.dumps(result, indent=2))
