/**
 * roleMiddleware(role)
 * Checks if the authenticated user has the required role.
 * Expects req.user set by authMiddleware.
 */
module.exports = function roleMiddleware(requiredRole) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthenticated' });
    }
    if (req.user.role !== requiredRole) {
      return res.status(403).json({ message: 'Forbidden: insufficient role' });
    }
    next();
  };
};
