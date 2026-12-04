// HttpError: an Error that also carries an HTTP status code,
// so services can say "this is a 409" without touching req/res.
class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

module.exports = HttpError;
