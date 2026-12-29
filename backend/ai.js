const { getExplanationForAnswer } = require('../ai/gemini');

function validText(value) {
    return typeof value === 'string' && value.trim().length > 0 && value.length <= 4000;
}

module.exports = function registerAiRoutes(app, clientUrl) {
    const pendingUsers = new Set();

    app.post('/api/ai/explanations', async (req, res) => {
        res.set('Cache-Control', 'no-store');
        if (!req.isAuthenticated() || req.user._isNewGoogleUser) {
            return res.status(401).json({ message: 'Please sign in again to request an explanation.' });
        }
        if (req.get('origin') && req.get('origin') !== clientUrl) {
            return res.status(403).json({ message: 'This request origin is not allowed.' });
        }

        const { question, incorrectAnswer } = req.body || {};
        if (!question || !validText(question.question) || !validText(question.correctAnswer)
            || !validText(incorrectAnswer) || !Array.isArray(question.options)
            || question.options.length > 20 || !question.options.every(validText)) {
            return res.status(400).json({ message: 'Please provide a valid question and selected answer.' });
        }
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || !apiKey.trim()) {
            return res.status(503).json({ message: 'AI explanations are currently unavailable.' });
        }

        const userId = String(req.user.id);
        if (pendingUsers.has(userId)) {
            return res.status(429).json({ message: 'Please wait for your current explanation.' });
        }
        pendingUsers.add(userId);
        try {
            const explanation = await getExplanationForAnswer(question, incorrectAnswer);
            res.json({ explanation });
        } catch (error) {
            console.error('Gemini explanation failed:', error.status || error.name);
            res.status(502).json({ message: 'Could not get an AI explanation. Please try again.' });
        } finally {
            pendingUsers.delete(userId);
        }
    });
};
