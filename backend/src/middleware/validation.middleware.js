import { z } from 'zod';

export const validateRequest = (schema) => (req, res, next) => {
    try {
        // Parse request body, query, and params against the schema
        const dataToValidate = {
            body: req.body,
            query: req.query,
            params: req.params,
        };

        schema.parse(dataToValidate);

        next();
    } catch (error) {
        if (error instanceof z.ZodError) {
            console.error('Validation Error (Zod):', JSON.stringify(error, null, 2));
            // Zod v3 uses .issues
            const issues = error.issues || error.errors || [];
            return res.status(400).json({
                error: 'Validation Error',
                details: issues.map((e) => ({
                    path: e.path.join('.'),
                    message: e.message,
                })),
            });
        }
        next(error);
    }
};
