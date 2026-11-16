jest.mock('@react-native-async-storage/async-storage', () => {
  // Use the AsyncStorage-provided Jest adapter in every test suite.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('@react-native-async-storage/async-storage/jest/async-storage-mock');
});
