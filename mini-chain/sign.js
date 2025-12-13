import { generateKeyPairSync, createHash, createSign, createVerify } from "crypto";

const {privateKey, publicKey } = generateKeyPairSync ("ec", {
    namedCurve: "secp256k1",
});

const pubDer = publicKey.export({ type: "spki", format: "der" });
const pseudoAddress = "0x" + createHash("sha256").update(pubDer).digest("hex").slice(0,40);

console.log("=== PUBLIC KEY (PEM) ===\n" + publicKey.export({ type: "spki", format: "pem" }));
console.log("=== PRIVATE KEY (PEM) ===\n" + privateKey.export({ type: "pkcs8", format: "pem" }));
console.log("Pseudo address:", pseudoAddress);

// 1) Construire une transaction minimale (ordre des champs stable)
const tx = {
  from: pseudoAddress,
  to: "0xB0bB0bB0bB0bB0bB0bB0bB0bB0bB0bB0bB0bB0bB", // démo
  amount: 50,
  nonce: 1,
};

// 2) Sérialiser le message (on signe EXACTEMENT cette chaîne)
const message = JSON.stringify(tx);

// 3) SIGNER avec la clé privée (ECDSA + SHA-256)
const signer = createSign("sha256");
signer.update(message);
signer.end();
const signatureHex = signer.sign(privateKey).toString("hex");

console.log("\nMessage:", message);
console.log("Signature (hex):", signatureHex);

// 4) VÉRIFIER avec la clé publique
const verifier = createVerify("sha256");
verifier.update(message);
verifier.end();
const isValid = verifier.verify(publicKey, Buffer.from(signatureHex, "hex"));
console.log("Signature valide ?", isValid);

// 5) Test d'intégrité : on change un champ → la signature devient invalide
const tampered = { ...tx, amount: 9999 };
const tamperedMsg = JSON.stringify(tampered);
const v2 = createVerify("sha256");
v2.update(tamperedMsg);
v2.end();
const stillValid = v2.verify(publicKey, Buffer.from(signatureHex, "hex"));
console.log("Après modification (amount=9999), valide ?", stillValid);