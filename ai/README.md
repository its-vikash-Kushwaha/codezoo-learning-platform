# CodeZoo AI

gemini.js generates answer explanations through the Gemini REST API. The Express backend calls this module from POST /api/ai/explanations after verifying the signed-in session and request data.

Configure GEMINI_API_KEY in backend/.env. GEMINI_MODEL defaults to gemini-3.1-flash-lite. The AI module runs inside the backend Node.js process and uses its built-in fetch implementation.

The frontend sends question data and the selected answer to the backend and receives only an explanation or a public error message.
