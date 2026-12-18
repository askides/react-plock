module.exports = {
  defaultIgnores: false,
  extends: ["@commitlint/config-conventional"],
  plugins: [
    {
      rules: {
        "message-lowercase": (parsed) => {
          const message = (parsed.raw ?? "").trim();

          return [message === message.toLowerCase(), "commit message must be entirely lowercase"];
        },
      },
    },
  ],
  rules: {
    "message-lowercase": [2, "always"],
    "scope-empty": [2, "never"],
  },
};
