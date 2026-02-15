/**
 * Validate bookmark data for create/update operations.
 * @param {Object} body - Request body
 * @param {boolean} isUpdate - If true, fields are optional (partial update)
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateBookmark(body, isUpdate = false) {
    const errors = [];

    // URL validation
    if (!isUpdate || body.url !== undefined) {
        if (!body.url || typeof body.url !== 'string' || body.url.trim() === '') {
            if (!isUpdate) errors.push('URL is required.');
        } else {
            try {
                new URL(body.url);
            } catch {
                errors.push('URL must be a valid format (e.g. https://example.com).');
            }
        }
    }

    // Title validation
    if (!isUpdate || body.title !== undefined) {
        if (!body.title || typeof body.title !== 'string' || body.title.trim() === '') {
            if (!isUpdate) errors.push('Title is required.');
        } else if (body.title.length > 200) {
            errors.push('Title must be 200 characters or fewer.');
        }
    }

    // Description validation
    if (body.description !== undefined) {
        if (typeof body.description !== 'string') {
            errors.push('Description must be a string.');
        } else if (body.description.length > 500) {
            errors.push('Description must be 500 characters or fewer.');
        }
    }

    // Tags validation
    if (body.tags !== undefined) {
        if (!Array.isArray(body.tags)) {
            errors.push('Tags must be an array.');
        } else if (body.tags.length > 5) {
            errors.push('Maximum of 5 tags allowed.');
        } else {
            const allStrings = body.tags.every(tag => typeof tag === 'string' && tag.trim() !== '');
            if (!allStrings) {
                errors.push('Each tag must be a non-empty string.');
            }
        }
    }

    return { valid: errors.length === 0, errors };
}

module.exports = { validateBookmark };
