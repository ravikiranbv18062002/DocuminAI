from sentence_transformers import SentenceTransformer

# Loads the model (downloads it once, then caches locally)
model = SentenceTransformer("all-MiniLM-L6-v2")

sentences = [
    "The cat sat on the mat.",
    "A feline rested on the rug.",
    "The stock market crashed today."
]

embeddings = model.encode(sentences)

print("Shape of embeddings:", embeddings.shape)
print("First 5 numbers of sentence 1's vector:", embeddings[0][:5])

# Prove similarity: sentence 1 and 2 should be closer than 1 and 3
from numpy import dot
from numpy.linalg import norm

def cosine_similarity(a, b):
    return dot(a, b) / (norm(a) * norm(b))

print("Similarity (cat/feline):", cosine_similarity(embeddings[0], embeddings[1]))
print("Similarity (cat/stock market):", cosine_similarity(embeddings[0], embeddings[2]))