const sanitizeHtml = require("sanitize-html");

function sanitizeValue(value) {
  if (typeof value === "string") {
    return sanitizeHtml(value, {
      allowedTags: [],
      allowedAttributes: {},
      disallowedTagsMode: "discard"
    }).trim();
  }
  if (Array.isArray(value)) return value.map(sanitizeValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, sanitizeValue(item)]));
  }
  return value;
}

module.exports = function sanitize(req, res, next) {
  req.body = sanitizeValue(req.body);
  next();
};
