
from sentence_transformers import SentenceTransformer, util
from collections import defaultdict
import numpy as np
import json


# Correct model ID from Hugging Face 🤗
model = SentenceTransformer("sentence-transformers/multi-qa-MiniLM-L6-cos-v1")


# Resume text chunks (replace with extracted lines from PDF)
resume_chunks = [

]

# Define section labels/prompts
section_prompts = {
    "Education": "This section contains academic degrees and institutions attended.",
    "Work Experience": "This section describes past jobs and internships.",
    "Skills": "This section lists technical and soft skills.",
    "Certifications": "This section includes certifications or online courses.",
    "Contact Information": "This section provides phone numbers and email.",
    "Awards": "This section describes awards or honors received.",
    "Publications": "This section lists research papers and published works."
}

# Embed section descriptions and chunks
section_embeddings = model.encode(list(section_prompts.values()), convert_to_tensor=True)
chunk_embeddings = model.encode(resume_chunks, convert_to_tensor=True)

# Compare similarity and assign labels
results = defaultdict(list)

for i, chunk_embedding in enumerate(chunk_embeddings):
    sims = util.cos_sim(chunk_embedding, section_embeddings)
    best_idx = np.argmax(sims.cpu().numpy())
    label = list(section_prompts.keys())[best_idx]
    results[label].append(resume_chunks[i])

# Pretty print
import json
print(json.dumps(results, indent=4))



# import fitz  # PyMuPDF
# from sentence_transformers import SentenceTransformer, util
# from collections import defaultdict
# import torch
# import json

# # ---- Step 1: Load the model ----
# model = SentenceTransformer("sentence-transformers/multi-qa-MiniLM-L6-cos-v1")

# # ---- Step 2: Load and extract PDF text ----
# def extract_text_from_pdf(pdf_path):
#     doc = fitz.open(pdf_path)
#     text = ""
#     for page in doc:
#         text += page.get_text()
#     return text

# # ---- Step 3: Chunk text into lines ----
# def chunk_text(raw_text):
#     lines = [line.strip() for line in raw_text.split("\n") if line.strip()]
#     return lines

# # ---- Step 4: Define section labels ----
# section_prompts = {
#     "Education": "Academic degrees and institutions attended.",
#     "Work Experience": "Jobs, roles, or internships held in the past.",
#     "Skills": "Technical or soft skills the candidate has.",
#     "Certifications": "Certifications or online courses completed.",
#     "Projects": "Projects worked on with tools/tech used.",
#     "Contact Information": "Phone number, email, LinkedIn, address.",
#     "Awards": "Awards or honors received.",
#     "Publications": "Papers or articles published by the candidate."
# }

# section_embeddings = model.encode(list(section_prompts.values()), convert_to_tensor=True)

# # ---- Step 5: Classify chunks into sections ----
# def classify_chunks(chunks):
#     results = defaultdict(list)
#     for chunk in chunks:
#         chunk_embedding = model.encode(chunk, convert_to_tensor=True)
#         sims = util.cos_sim(chunk_embedding, section_embeddings)
#         best_idx = torch.argmax(sims).item()
#         label = list(section_prompts.keys())[best_idx]
#         results[label].append(chunk)
#     return results

# # ---- Step 6: Run on a sample PDF ----
# if __name__ == "__main__":
#     pdf_path = "path/to/your/resume.pdf"  # 👈 Replace this
#     raw_text = extract_text_from_pdf(pdf_path)
#     chunks = chunk_text(raw_text)
#     sectioned_resume = classify_chunks(chunks)

#     # Output result
#     print(json.dumps(sectioned_resume, indent=4))
