/* =========================================================================
 * PRIVATE GATE KEY HASH
 * Shared by the browser gate (index.html) and the local rotation tool.
 * The repository stores only the hash of the gate key, never the key itself.
 *
 * This is a 128-bit non-cryptographic hash. A long random key makes preimage
 * recovery impractical; it is a convenience gate, not a secret store.
 * ========================================================================= */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GateKey = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function cyrb128(str) {
    let h1 = 1779033703;
    let h2 = 3144134277;
    let h3 = 1013904242;
    let h4 = 2773480762;
    for (let i = 0, k; i < str.length; i++) {
      k = str.charCodeAt(i);
      h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
      h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
      h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
      h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
    }
    h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
    h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
    h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
    h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
    h1 ^= h2 ^ h3 ^ h4;
    h2 ^= h1;
    h3 ^= h1;
    h4 ^= h1;
    return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0]
      .map((x) => x.toString(16).padStart(8, '0'))
      .join('');
  }

  // Public half of the P-256 key used to sign short-lived trial links. The
  // matching private key stays in the gitignored private-src/keys folder.
  var TRIAL_PUBLIC_KEY = {
    kty: 'EC',
    crv: 'P-256',
    x: '6isbtF0MQ0sBQEOLrT_1boC5dZDdZ4N3W93fQwSJa2Y',
    y: 'IDXP8tb2syKoZQDP6JHFs1a1deSCuY1RP6TgTi2PKTQ'
  };

  function base64urlToBytes(value) {
    var text = String(value || '').replace(/-/g, '+').replace(/_/g, '/');
    while (text.length % 4) text += '=';
    var binary = atob(text);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  // Token format: <expiry-ms-base36>.<P-256 signature-base64url>
  // The signature covers "trial:<expiry-ms-base36>".
  async function verifyTrialToken(token) {
    if (!token || typeof token !== 'string') return null;
    var dot = token.indexOf('.');
    if (dot <= 0 || dot === token.length - 1) return null;
    var expiryPart = token.slice(0, dot);
    var signaturePart = token.slice(dot + 1);
    if (!/^[0-9a-z]+$/.test(expiryPart) || !/^[A-Za-z0-9_-]+$/.test(signaturePart)) return null;

    var expiryMs = parseInt(expiryPart, 36);
    if (!Number.isFinite(expiryMs) || expiryMs <= 0) return null;
    var webCrypto = typeof globalThis !== 'undefined' ? globalThis.crypto : null;
    if (!webCrypto && typeof window !== 'undefined') webCrypto = window.crypto;
    if (!webCrypto || !webCrypto.subtle || typeof TextEncoder === 'undefined') return null;

    try {
      var key = await webCrypto.subtle.importKey(
        'jwk',
        TRIAL_PUBLIC_KEY,
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['verify']
      );
      var payload = new TextEncoder().encode('trial:' + expiryPart);
      var valid = await webCrypto.subtle.verify(
        { name: 'ECDSA', hash: 'SHA-256' },
        key,
        base64urlToBytes(signaturePart),
        payload
      );
      if (!valid) return { valid: false, expired: false, expiresAt: expiryMs };
      if (Date.now() >= expiryMs) return { valid: false, expired: true, expiresAt: expiryMs };
      return { valid: true, expired: false, expiresAt: expiryMs };
    } catch (_e) {
      return null;
    }
  }

  return { cyrb128: cyrb128, verifyTrialToken: verifyTrialToken };
});
