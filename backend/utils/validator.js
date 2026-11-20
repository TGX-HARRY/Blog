const validator = require("validator");
const disposableDomains = require("disposable-email-domains");
const disposableSet = new Set(disposableDomains);

const urlValidator = {
    validator: function (value) {
        if (!value) return true;
        try {
            const parsed = new URL(value);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
            return false;
        }
    },
    message: (props) => `${props.value} is not a valid HTTP/HTTPS URL`
};

// utils/emailCheck.js
const dns = require("dns").promises;

const hasValidMxRecord = async (email) => {
  if (!isCleanEmailSyntax(email)) {
    return false;
  }

  // In non-production environments or if DNS is unreachable, accept valid syntax
  if (process.env.NODE_ENV !== "production") {
    return true;
  }

  try {
    const domain = email.split("@")[1];
    const records = await dns.resolveMx(domain);
    return Array.isArray(records) && records.length > 0;
  } catch (err) {
    if (err.code === "ECONNREFUSED" || err.code === "ENOTFOUND" || err.code === "SERVFAIL") {
      return true;
    }
    return false; // NXDOMAIN or no mail server configured
  }
};

const isCleanEmailSyntax = (email) => {
  if (!email || !validator.isEmail(email)) return false;
  const domain = email.split("@")[1].toLowerCase();
  return !disposableSet.has(domain); // Rejects mailinator, temp-mail, etc.
};

module.exports = { urlValidator, hasValidMxRecord, isCleanEmailSyntax };