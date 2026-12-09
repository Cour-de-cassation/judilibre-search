const { createHash } = require('node:crypto');

export function hashPreference(preference) {
  const hash = createHash('sha256');
  hash.update(preference);
  return hash.digest('hex');
}

module.exports.getPreference = function (req) {
  try {
    // Useful headers sent by PISTE that could be used as ES "preference" (cf. issue #743):
    // - authorization: the closest thing to a session ID
    // - x-remote-ip (or x-ip-header, or forwarded ?): the actual user remote IP address
    // Otherwise, simply use the IP address computed by Express...
    return hashPreference(req.header('authorization') || req.header('x-remote-ip') || req.ip);
  } catch (_ignore) {}
  return 'preventbouncingresults'; // Legacy
};
