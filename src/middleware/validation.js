import Joi from 'joi';

const listQuerySchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .optional()
    .default(1)
    .messages({
      'number.base': 'page must be a number',
      'number.integer': 'page must be an integer',
      'number.min': 'page must be at least 1',
    }),
  pageSize: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .optional()
    .default(10)
    .messages({
      'number.base': 'pageSize must be a number',
      'number.integer': 'pageSize must be an integer',
      'number.min': 'pageSize must be at least 1',
      'number.max': 'pageSize must be at most 100',
    }),
  search: Joi.string()
    .optional()
    .allow('')
    .messages({
      'string.base': 'search must be a string',
    }),
  sortBy: Joi.string()
    .optional()
    .messages({
      'string.base': 'sortBy must be a string',
    }),
  sortOrder: Joi.string()
    .valid('asc', 'desc')
    .optional()
    .default('asc')
    .messages({
      'string.base': 'sortOrder must be a string',
      'any.only': 'sortOrder must be either "asc" or "desc"',
    }),
});

export const validateListQuery = (allowedSortFields = []) => {
  return (req, res, next) => {
    const { error, value } = listQuerySchema.validate(req.query, {
      abortEarly: false,
      convert: true,
    });

    if (error) {
      return res.status(400).json({
        error: 'Validation error',
        details: error.details.map((detail) => detail.message),
      });
    }

    if (value.sortBy && allowedSortFields.length > 0) {
      if (!allowedSortFields.includes(value.sortBy)) {
        return res.status(400).json({
          error: 'Validation error',
          details: [`sortBy must be one of: ${allowedSortFields.join(', ')}`],
        });
      }
    }

    req.query = value;
    next();
  };
};
