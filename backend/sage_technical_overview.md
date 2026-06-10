# Sage 3.0: Technical Architecture & Implementation Guide

This document explains how **Sage** (the AI Agent) works under the hood, specifically how it connects to real-time data sources like Attendance, Classes, and the Mess Menu.

## 1. High-Level Architecture

Sage is not just a chatbot; it is a **Retrieval-Augmented Generation (RAG)** agent. Before answering any user query, it performs the following steps:

1.  **Context Gathering**: Fetches live data from various services (`newtonService`, `messService`, `vectorService`).
2.  **Prompt Engineering**: Injects this data into a strict "System Prompt" that defines Sage's persona and rules.
3.  **Inference**: Sends the data + user query to Google Gemini (`gemini-2.5-flash`) to generate a response.

---

## 2. Real-Time Data Sources

Sage does not guess; it reads live data. Here is how each feature works:

### A. Attendance (`newtonService.js`)
*   **Source**: Newton School API (`/self_performance`).
*   **Logic**:
    *   Fetches `total_lectures` and `attended_lectures`.
    *   Calculates the exact percentage: `(attended / total) * 100`.
    *   **Risk Assessment**:
        *   **< 75%**: Flags as "Danger".
        *   **> 75%**: Flags as "Safe".
    *   **Projection**: Calculates what the percentage *will be* if the user skips the next class.

### B. Classes (`newtonService.js`)
*   **Source**: Newton School API (`/lecture_slot/all`).
*   **Logic**:
    *   We do **not** use the timeline endpoint (which was unreliable).
    *   We query the `lecture_slot` endpoint for a specific time range (Start of Day to End of Day).
    *   **Today & Tomorrow**: Sage fetches two separate lists: one for `Today` and one for `Tomorrow`.
    *   **Data Points**: Extracts Class Name, Room Number, Time, and Instructor.

### C. Mess Menu (`messService.js`)
*   **Source**: Rishiverse API (`https://rishiverse-api.rishihood.edu.in/api/v1/mess`).
*   **Logic**:
    *   Bypasses the local database cache to ensure 100% accuracy.
    *   Fetches the menu for the specific date requested.
    *   Sage is explicitly instructed to look at this data when asked "What's for lunch?".

---

## 3. Vector Intelligence (Friend Discovery)

Sage can find "friends" based on shared interests using Semantic Search.

*   **Service**: `vectorService.js`
*   **Database**: **Pinecone** (Vector DB).
*   **Process**:
    1.  **Embedding**: When a user updates their profile (Bio, Interests), we generate a "vector embedding" (a list of numbers representing meaning) using Google Gemini (`embedding-001`).
    2.  **Storage**: This vector is stored in Pinecone.
    3.  **Query**: When you ask "Who is like me?", we convert your profile into a vector and ask Pinecone for the "nearest neighbors" (mathematically similar users).
    4.  **Result**: Sage gets a list of users who *mean* the same things you do, even if they use different words.

---

## 4. The "Brain" (`routes/ai.js`)

This file is the conductor. It orchestrates the entire flow:

1.  **`getContextData()`**:
    *   Calls `getAttendance(userId)`
    *   Calls `getClasses(today)` AND `getClasses(tomorrow)`
    *   Calls `messService.fetchMenu()`
    *   Calls `vectorService.findSimilarUsers()`
2.  **System Prompt**:
    *   We inject all this JSON data into the prompt.
    *   We enforce **Strict Formatting Rules**:
        *   No Markdown bolding (`**`).
        *   Use Emojis (📅, ⏰) for structure.
        *   Be friendly and supportive ("College Best Friend" persona).

## 5. Summary of Files

| File | Purpose |
| :--- | :--- |
| `backend/routes/ai.js` | The main AI route. Handles context gathering and prompting. |
| `backend/services/newtonService.js` | Fetches live Attendance and Class schedules. |
| `backend/services/messService.js` | Fetches live Mess Menu from the external API. |
| `backend/services/vectorService.js` | Handles Pinecone interactions and Embeddings. |
| `backend/services/knowledgeService.js` | (Legacy) Handles static world state (events, posts). |

---

**To make changes:**
*   **Edit Logic**: Modify the respective service file.
*   **Edit Persona**: Modify the `prompt` string in `backend/routes/ai.js`.
