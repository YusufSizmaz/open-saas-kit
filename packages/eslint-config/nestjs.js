/** @type {import('eslint').Linter.Config} */
module.exports = {
  extends: [require.resolve('./index')],
  rules: {
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/no-extraneous-class': 'off',
    'import/no-internal-modules': [
      'error',
      {
        forbid: ['@/modules/*/!(index)'],
      },
    ],
  },
};
