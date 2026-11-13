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

module.exports = { urlValidator };