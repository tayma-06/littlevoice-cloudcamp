# Caregiver assistant

The **Ask** page answers an adult's questions about LittleVoice and, with permission, about one child's plan. It first searches trusted text and then answers only from what it found. This method is called retrieval-augmented generation (RAG). The assistant never speaks for the child and does not give medical or therapy advice.

## Ask a question

1. Open **Caregiver Area → Ask** and type a question in Bangla or English. Questions about the app need no permission.
2. To ask about your own documents or this child's plan, turn on **Caregiver assistant** in **Settings**. Then paste a text, such as a visit summary or school letter, or choose a `.txt` or `.md` file.
3. Select a number in an answer to open the passage it came from.

| Heading | Meaning |
| --- | --- |
| **Answer** | A model wrote it, and every sentence passed the checks below. |
| **From your sources** | No model is running, or its answer failed a check. The closest passages are shown instead. |
| **No answer found** | Nothing was related closely enough, or the model reported that the passages do not answer the question. |

## How an answer is made

1. **Collect.** The library holds a built-in guide of 41 topics in both languages. With permission it also holds the caregiver's documents and short descriptions of this child's records.
2. **Split.** Documents are cut into passages of up to 500 characters at sentence ends. A short last sentence is repeated in the next passage so that an idea is not cut in half.
3. **Search twice.** Word search (BM25) understands common Bangla and English word endings. Meaning search compares vectors from an embedding model, so a Bangla question can find an English passage.
4. **Merge.** Reciprocal rank fusion combines both lists and keeps up to five passages. Each one must share enough words with the question or be close enough in meaning. If none is, the search ends with no answer and no model is called.
5. **Write.** A language model receives the question and those passages. It returns one to four sentences, each with the numbers of its passages.
6. **Check.** The server rejects the whole answer if any sentence fails one of these checks:
   * It cites a passage, and that passage exists.
   * It is in the language of the question.
   * Its numbers appear together in the closest sentence of the cited passage. A number from the question does not count.
   * At least half of its words come from the cited passage.
   * It does not deny what the passage affirms, or affirm what the passage denies.

The last two checks need the answer and passage to be in the same language. When they differ, only the citation, language and number checks apply.

## What it reads and where it goes

| Source | Permission | Can it leave this computer? |
| --- | --- | --- |
| App guide | None | Only if an outside model is configured and **External text processing** is on. The question is then sent too. |
| Documents you add | Caregiver assistant | No |
| Goal, notes, reviews, practice counts, and the topics and needs saved in Settings | Caregiver assistant | No |

Recordings, photos and the speech dictionary are never included. The nickname is left out too, unless someone typed it into a note or document. Questions and answers are not saved. The request log keeps only the route and time.

Documents and their vectors are encrypted with the other private fields. Vectors for the guide and the child's records stay in memory. Turning off the permission deletes the documents. So does deleting the child or the account.

## Set up the models

The page works without any model. It then uses word search and shows the closest passages. For written answers and meaning search, install [Ollama](https://ollama.com/download) on the computer that runs LittleVoice and download two models. Together they need about 5 GB, plus the Ollama program.

```powershell
ollama pull bge-m3
ollama pull gemma3:4b
```

Add these lines to `.env` in the folder above `littlevoice-app`, then restart the server.

```
LITTLEVOICE_MODEL=gemma3:4b
RAG_EMBEDDING_PROVIDER=ollama
RAG_EMBEDDING_MODEL=bge-m3
```

The small line under an answer should now say **Written by gemma3:4b on this computer · Searched by meaning and words**. `LITTLEVOICE_MODEL` also turns on the optional suggestions elsewhere in the app.

The Python AI service can supply meaning search instead, with `RAG_EMBEDDING_PROVIDER=sentence-transformers`. Its default model, `paraphrase-multilingual-MiniLM-L12-v2`, does not list Bangla among its languages, so `bge-m3` is the better choice for Bangla.

## How well it works

**No embedding or answer model has been measured yet.** The results below cover word search and the answer checks. All questions and answers were written by hand for this test and use fictional records. They are not real caregiver questions.

Run `node tests/rag-eval.mjs` to repeat the search test. Add `--details` to list every miss. With an embedding model configured it also measures meaning search.

| Word search only | Questions | Right source first | Right source in top 5 | Unrelated questions declined |
| --- | --- | --- | --- | --- |
| App guide, used for tuning | 36 | 64% | 75% | 100% |
| App guide, kept aside | 36 | 57% | 64% | 75% |
| Added documents | 12 | 33% | 50% | – |
| Child's records | 12 | 42% | 83% | – |

Many questions avoid the words of the passage on purpose, and half of the document questions are in the other language. Word search cannot connect those, which is why an embedding model matters.

| Answer checks | Right answers accepted | Wrong answers stopped |
| --- | --- | --- |
| Used for tuning | 30 of 30 | 19 of 24 |
| Kept aside | 30 of 30 | 21 of 24 |

A wrong answer can still pass if it reuses the passage's words in another sense. "Nicknames are encrypted" is one example. The source is always shown so that the reader can check it.

The similarity limits in [embeddings.mjs](../server/embeddings.mjs) are starting values. After installing a model, run the search test and set `RAG_MIN_SIMILARITY` if unrelated questions are not declined.

## Limits

* It reads plain text only. For PDF or Word, copy the text and paste it.
* A child can have ten documents of up to 20,000 characters each. A question can have 300 characters.
* Every question stands alone. The assistant does not remember the previous one.
* It searches only your own active child. An invited therapist cannot use it on a shared child.
* The browser-only demo does not include it.
* No speech-language professional has reviewed the guide.

## Implementation

| File | Role |
| --- | --- |
| [knowledge.mjs](../server/knowledge.mjs) | The guide. Text in “quotes” names a label on screen, and a test checks that the label exists. |
| [records.mjs](../server/records.mjs) | Describes one child's records in both languages |
| [passages.mjs](../server/passages.mjs) | Splitting, search and answer checks, with no model, network or database |
| [embeddings.mjs](../server/embeddings.mjs) | Vectors from Ollama or the Python service, only on this computer |
| [ask.mjs](../server/ask.mjs) | Document storage, prompt and the steps above |
| [Ask.tsx](../src/Ask.tsx) | The page |

See the [API routes](../server/README.md#caregiver-assistant). Run `node --test server/ask.test.mjs tests/passages.test.mjs` for the server and search checks. They use a stand-in for the models. `e2e/ask.spec.ts` covers the page in both languages.
