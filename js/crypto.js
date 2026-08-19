window.PO = window.PO || {};

PO.b64 = {
  fromBytes(bytes) {
    let s = "";
    const a = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  },
  toBytes(str) {
    const pad = str.replace(/-/g, "+").replace(/_/g, "/");
    const p = pad + "===".slice((pad.length + 3) % 4);
    const bin = atob(p);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  },
};

PO.crypto = {
  async deriveKey(passphrase, salt) {
    const enc = new TextEncoder();
    const material = await crypto.subtle.importKey(
      "raw",
      enc.encode(passphrase),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  },

  async encryptJson(obj, passphrase) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await this.deriveKey(passphrase, salt);
    const pt = new TextEncoder().encode(JSON.stringify(obj));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, pt));
    return PO.b64.fromBytes(
      new TextEncoder().encode(
        JSON.stringify({
          v: 1,
          s: PO.b64.fromBytes(salt),
          i: PO.b64.fromBytes(iv),
          c: PO.b64.fromBytes(ct),
        })
      )
    );
  },

  async decryptJson(token, passphrase) {
    const pack = JSON.parse(new TextDecoder().decode(PO.b64.toBytes(token)));
    const salt = PO.b64.toBytes(pack.s);
    const iv = PO.b64.toBytes(pack.i);
    const ct = PO.b64.toBytes(pack.c);
    const key = await this.deriveKey(passphrase, salt);
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
    return JSON.parse(new TextDecoder().decode(pt));
  },
};
