/** @type {import('eslint').Linter.Config} */
module.exports = {
  extends: [require.resolve('./index')],
  env: {
    browser: true,
  },
  rules: {
    '@typescript-eslint/explicit-function-return-type': 'off',
  },
};
