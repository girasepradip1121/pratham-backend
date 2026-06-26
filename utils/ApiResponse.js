class ApiResponse {
  static success(res, data = null, message = 'Success') {
    return res.json({
      success: true,
      message,
      data,
    });
  }

  static error(res, statusCode = 500, message = 'Error', errors = null) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors,
    });
  }
}

module.exports = ApiResponse;
