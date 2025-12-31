const arcjet = require("@arcjet/node");

const aj = arcjet({
  key: process.env.ARCJET_KEY,
  rules: [
    arcjet.rateLimit({
      mode: "LIVE",
      window: "1m",
      max: 100,
    }),
  ],
});

module.exports = aj;
